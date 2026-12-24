/* Persistencia local, control diario vacío por fecha, respaldo JSON y migración del HTML anterior. */
(function () {
  window.GT = window.GT || {};

  const STORAGE_KEY = 'gymtracker_tactico_pwa_v1';
  const LEGACY_KEY = 'gymtracker_tactico_vacaciones_v1';

  const DEFAULT_THRESHOLDS = {
    maxRpeToIncrease: 8,
    increasePctMin: 2,
    increasePctMax: 5,
    minWeightIncrementKg: 2.5,
    decreasePctMin: 5,
    decreasePctMax: 10,
    sessionsBelowRangeToDecrease: 2,
    fatigueSetsReduction: 1,
    painSuspendThreshold: 4,
    weeksForDeload: 2
  };

  function pad2(n) {
    return String(n).padStart(2, '0');
  }

  // Fecha local calendario (YYYY-MM-DD), evitando el salto UTC de toISOString()
  function getTodayKey(dateObj) {
    const d = dateObj || new Date();
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
  }

  function getTodayDayId(dateObj) {
    const map = ['domingo', 'lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado'];
    const d = dateObj || new Date();
    return map[d.getDay()] || 'lunes';
  }

  function createEmptyDailyCheckin() {
    return {
      protein: false,
      medication: false,
      sleep: '',
      forearm: '',
      hip: '',
      notes: ''
    };
  }

  function createDefaultState() {
    return {
      schemaVersion: 1,
      activeDayId: getTodayDayId(),
      activeBlockFilter: 'ALL',
      tacticalMode: 'normal', // 'normal' | 'marcha' | 'desfile'
      physicalCondition: 'optimo', // 'optimo' | 'fatiga' | 'molestia'
      showKine: false,
      showTrack: false,
      deloadWeekActive: false,
      autoRest: true,
      wakeLockEnabled: true,
      notificationsEnabled: false,
      thresholds: Object.assign({}, DEFAULT_THRESHOLDS),
      confirmedDoubleSessionDates: {}, // { 'YYYY-MM-DD:lunes': true }
      proposalDecisions: {}, // { [proposalId]: 'accepted' | 'rejected' }
      sessionExercises: {}, // { [exId]: { sets: [{done, weight, reps}], rpe, pain, suspended, adjustedSetCount, targetWeightOverride, notes } }
      exerciseHistory: {}, // { [exId]: [{ date, sets, rpe, pain, mode, condition, notes }] }
      dailyCheckins: {}, // { ['YYYY-MM-DD']: { protein, medication, sleep, forearm, hip, notes } }
      weeklyArchive: [], // [{ date, pct, doneSets, totalSets, forearm, hip, condition }]
      legacyMigration: {
        status: 'none', // 'none' | 'migrated' | 'manual'
        migratedAt: null,
        exerciseCount: 0,
        historyCount: 0
      }
    };
  }

  function normalizeState(raw) {
    const base = createDefaultState();
    if (!raw || typeof raw !== 'object') return base;

    const merged = Object.assign({}, base, raw);
    merged.thresholds = Object.assign({}, DEFAULT_THRESHOLDS, raw.thresholds || {});
    merged.confirmedDoubleSessionDates =
      raw.confirmedDoubleSessionDates && typeof raw.confirmedDoubleSessionDates === 'object'
        ? raw.confirmedDoubleSessionDates
        : {};
    merged.proposalDecisions =
      raw.proposalDecisions && typeof raw.proposalDecisions === 'object'
        ? raw.proposalDecisions
        : {};
    merged.sessionExercises =
      raw.sessionExercises && typeof raw.sessionExercises === 'object'
        ? raw.sessionExercises
        : {};
    merged.exerciseHistory =
      raw.exerciseHistory && typeof raw.exerciseHistory === 'object'
        ? raw.exerciseHistory
        : {};
    merged.dailyCheckins =
      raw.dailyCheckins && typeof raw.dailyCheckins === 'object'
        ? raw.dailyCheckins
        : {};
    merged.weeklyArchive = Array.isArray(raw.weeklyArchive) ? raw.weeklyArchive : [];
    merged.legacyMigration = Object.assign({}, base.legacyMigration, raw.legacyMigration || {});

    if (!['normal', 'marcha', 'desfile'].includes(merged.tacticalMode)) {
      merged.tacticalMode = 'normal';
    }
    if (!['optimo', 'fatiga', 'molestia'].includes(merged.physicalCondition)) {
      merged.physicalCondition = 'optimo';
    }
    return merged;
  }

  function getDailyCheckin(state, dateKey) {
    const key = dateKey || getTodayKey();
    if (!state.dailyCheckins[key] || typeof state.dailyCheckins[key] !== 'object') {
      // SIEMPRE vacío cada nuevo día calendario
      state.dailyCheckins[key] = createEmptyDailyCheckin();
    }
    return state.dailyCheckins[key];
  }

  function getLastRecordedWeight(state, exId) {
    const hist = state.exerciseHistory[exId];
    if (!Array.isArray(hist) || hist.length === 0) return '';
    for (let i = hist.length - 1; i >= 0; i--) {
      const entry = hist[i];
      if (!entry || !Array.isArray(entry.sets)) continue;
      for (let j = entry.sets.length - 1; j >= 0; j--) {
        const w = entry.sets[j] && entry.sets[j].weight;
        if (w !== '' && w !== null && w !== undefined) {
          return String(w);
        }
      }
    }
    return '';
  }

  function ensureExerciseSession(state, ex) {
    if (!ex || !ex.id) return null;
    const defaultSetsCount = Math.max(1, Number(ex.sets) || 1);
    const existing = state.sessionExercises[ex.id];
    const lastWeight = getLastRecordedWeight(state, ex.id);

    if (!existing || typeof existing !== 'object') {
      const rec = {
        sets: Array.from({ length: defaultSetsCount }, () => ({
          done: false,
          weight: lastWeight,
          reps: ''
        })),
        rpe: '',
        pain: 0,
        suspended: false,
        adjustedSetCount: null,
        targetWeightOverride: null,
        notes: ''
      };
      state.sessionExercises[ex.id] = rec;
      return rec;
    }

    if (!Array.isArray(existing.sets)) {
      existing.sets = [];
    }
    while (existing.sets.length < defaultSetsCount) {
      const fallbackWeight =
        existing.targetWeightOverride !== null && existing.targetWeightOverride !== undefined && existing.targetWeightOverride !== ''
          ? String(existing.targetWeightOverride)
          : lastWeight;
      existing.sets.push({ done: false, weight: fallbackWeight, reps: '' });
    }
    if (existing.sets.length > defaultSetsCount) {
      existing.sets = existing.sets.slice(0, defaultSetsCount);
    }

    for (let i = 0; i < existing.sets.length; i++) {
      const s = existing.sets[i] || {};
      existing.sets[i] = {
        done: Boolean(s.done),
        weight: s.weight === null || s.weight === undefined ? '' : String(s.weight),
        reps: s.reps === null || s.reps === undefined ? '' : String(s.reps)
      };
    }

    if (existing.rpe === null || existing.rpe === undefined) existing.rpe = '';
    if (existing.pain === null || existing.pain === undefined || isNaN(Number(existing.pain))) {
      existing.pain = 0;
    } else {
      existing.pain = Math.max(0, Math.min(10, Number(existing.pain)));
    }
    existing.suspended = Boolean(existing.suspended);
    if (typeof existing.notes !== 'string') existing.notes = '';
    if (existing.adjustedSetCount !== null && existing.adjustedSetCount !== undefined) {
      const adj = Number(existing.adjustedSetCount);
      existing.adjustedSetCount = isNaN(adj) ? null : Math.max(1, Math.min(defaultSetsCount, adj));
    } else {
      existing.adjustedSetCount = null;
    }
    if (existing.targetWeightOverride === undefined) existing.targetWeightOverride = null;

    return existing;
  }

  function getEffectiveSetCount(ex, sessionRec) {
    const baseCount = Math.max(1, Number(ex.sets) || 1);
    if (sessionRec && sessionRec.adjustedSetCount !== null && sessionRec.adjustedSetCount !== undefined) {
      return Math.max(1, Math.min(baseCount, Number(sessionRec.adjustedSetCount)));
    }
    return baseCount;
  }

  function syncExerciseToHistory(state, ex, dateKey) {
    if (!ex || !ex.id) return;
    const key = dateKey || getTodayKey();
    const rec = ensureExerciseSession(state, ex);
    const effCount = getEffectiveSetCount(ex, rec);
    const activeSets = rec.sets.slice(0, effCount);

    const hasDone = activeSets.some((s) => s.done);
    const hasPain = Number(rec.pain) > 0;
    const hasRpe = rec.rpe !== '' && rec.rpe !== null && rec.rpe !== undefined;
    const isSuspended = Boolean(rec.suspended);

    if (!state.exerciseHistory[ex.id]) {
      state.exerciseHistory[ex.id] = [];
    }
    const list = state.exerciseHistory[ex.id];
    const existingIdx = list.findIndex((item) => item && item.date === key);

    if (!hasDone && !hasPain && !hasRpe && !isSuspended) {
      if (existingIdx >= 0) {
        list.splice(existingIdx, 1);
      }
      if (list.length === 0) {
        delete state.exerciseHistory[ex.id];
      }
      return;
    }

    const snapshot = {
      date: key,
      sets: activeSets.map((s) => ({
        done: Boolean(s.done),
        weight: s.weight === '' ? '' : String(s.weight),
        reps: s.reps === '' ? '' : String(s.reps)
      })),
      rpe: hasRpe ? Number(rec.rpe) : '',
      pain: Number(rec.pain) || 0,
      suspended: isSuspended,
      mode: state.tacticalMode,
      condition: state.physicalCondition,
      notes: rec.notes || ''
    };

    if (existingIdx >= 0) {
      list[existingIdx] = snapshot;
    } else {
      list.push(snapshot);
    }
    list.sort((a, b) => String(a.date).localeCompare(String(b.date)));
  }

  function parseLegacyReps(repsStr, setCount) {
    const raw = String(repsStr || '').trim();
    if (!raw) return Array(setCount).fill('');
    const parts = raw.split(/[\s,\-\/xX]+/).filter((p) => /^\d+(\.\d+)?$/.test(p));
    if (parts.length === 0) return Array(setCount).fill('');
    if (parts.length === 1) return Array(setCount).fill(parts[0]);
    return Array.from({ length: setCount }, (_, i) => (i < parts.length ? parts[i] : parts[parts.length - 1]));
  }

  function normalizeWeightString(w) {
    const cleaned = String(w || '').trim().replace(',', '.').replace(/[^\d.]/g, '');
    if (!cleaned) return '';
    const num = Number(cleaned);
    if (isNaN(num)) return '';
    return String(num);
  }

  // Migra datos del HTML anterior SIN precargar proteína, medicamento ni sueño del día
  function migrateFromLegacyData(state, legacyObj, dateKey) {
    if (!legacyObj || typeof legacyObj !== 'object') {
      return { migrated: false, exerciseCount: 0, historyCount: 0 };
    }
    const today = dateKey || getTodayKey();
    const legacyExercises = legacyObj.exercises && typeof legacyObj.exercises === 'object' ? legacyObj.exercises : {};
    let exerciseCount = 0;
    let historyCount = 0;

    Object.keys(legacyExercises).forEach((exId) => {
      const oldRec = legacyExercises[exId];
      if (!oldRec || typeof oldRec !== 'object') return;
      const ex = window.GT.DATA ? window.GT.DATA.findExerciseById(exId) : null;
      const setCount = ex ? ex.sets : Math.max(1, Array.isArray(oldRec.sets) ? oldRec.sets.length : 1);
      const oldSets = Array.isArray(oldRec.sets) ? oldRec.sets : [];
      const weightVal = normalizeWeightString(oldRec.weight);
      const parsedReps = parseLegacyReps(oldRec.reps, setCount);
      const statusNote = oldRec.status && oldRec.status !== 'Óptimo' ? 'Estado previo HTML: ' + oldRec.status : '';
      const hasAnyData = Boolean(weightVal) || oldSets.some(Boolean) || Boolean(String(oldRec.reps || '').trim()) || Boolean(statusNote);

      if (!hasAnyData) return;

      const setsMapped = Array.from({ length: setCount }, (_, i) => ({
        done: Boolean(oldSets[i]),
        weight: weightVal,
        reps: parsedReps[i] || ''
      }));

      state.sessionExercises[exId] = {
        sets: setsMapped,
        rpe: '',
        pain: 0,
        suspended: false,
        adjustedSetCount: null,
        targetWeightOverride: null,
        notes: statusNote
      };

      if (setsMapped.some((s) => s.done) || weightVal) {
        if (!state.exerciseHistory[exId]) state.exerciseHistory[exId] = [];
        const alreadyToday = state.exerciseHistory[exId].some((h) => h.date === today);
        if (!alreadyToday) {
          state.exerciseHistory[exId].push({
            date: today,
            sets: setsMapped.map((s) => ({ done: s.done, weight: s.weight, reps: s.reps })),
            rpe: '',
            pain: 0,
            suspended: false,
            mode: 'normal',
            condition: 'optimo',
            notes: statusNote ? statusNote + ' (migrado)' : 'Migrado desde HTML anterior'
          });
          state.exerciseHistory[exId].sort((a, b) => String(a.date).localeCompare(String(b.date)));
        }
      }
      exerciseCount += 1;
    });

    if (Array.isArray(legacyObj.history)) {
      legacyObj.history.forEach((h) => {
        if (!h || typeof h !== 'object') return;
        const entry = {
          date: String(h.date || today),
          pct: Number(h.pct) || 0,
          doneSets: Number(h.doneSets) || 0,
          totalSets: Number(h.totalSets) || 0,
          forearm: String(h.forearm || ''),
          hip: String(h.hip || ''),
          condition: 'migrado'
        };
        const dup = state.weeklyArchive.some(
          (x) => x.date === entry.date && x.doneSets === entry.doneSets && x.totalSets === entry.totalSets
        );
        if (!dup) {
          state.weeklyArchive.push(entry);
          historyCount += 1;
        }
      });
    }

    // Intencionalmente NO migramos feedback.protein, feedback.levo ni feedback.sleep al check-in diario
    // para respetar la regla de que comienzan vacías cada día.
    getDailyCheckin(state, today);

    state.legacyMigration = {
      status: 'migrated',
      migratedAt: new Date().toISOString(),
      exerciseCount: exerciseCount,
      historyCount: historyCount
    };

    return { migrated: true, exerciseCount: exerciseCount, historyCount: historyCount };
  }

  function loadState() {
    let state = null;
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        state = normalizeState(JSON.parse(raw));
      }
    } catch (e) {
      state = null;
    }

    if (!state) {
      state = createDefaultState();
    }

    // Intento automático único de migración desde el mismo origen si existe la clave del HTML anterior
    if (state.legacyMigration.status === 'none') {
      try {
        const legacyRaw = localStorage.getItem(LEGACY_KEY);
        if (legacyRaw) {
          const legacyParsed = JSON.parse(legacyRaw);
          const result = migrateFromLegacyData(state, legacyParsed, getTodayKey());
          if (result.migrated) {
            saveState(state);
          }
        }
      } catch (e) {
        // Ignorar si no es JSON válido
      }
    }

    // Garantizar que el check-in del día actual exista vacío si es un día nuevo
    getDailyCheckin(state, getTodayKey());
    return state;
  }

  function saveState(state) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      return true;
    } catch (e) {
      return false;
    }
  }

  function exportBackupJson(state) {
    const payload = {
      app: 'GymTrackerTactico',
      schemaVersion: 1,
      exportedAt: new Date().toISOString(),
      data: state
    };
    return JSON.stringify(payload, null, 2);
  }

  function countStats(state) {
    const exHistoryKeys = Object.keys(state.exerciseHistory || {});
    let historyEntries = 0;
    exHistoryKeys.forEach((k) => {
      if (Array.isArray(state.exerciseHistory[k])) {
        historyEntries += state.exerciseHistory[k].length;
      }
    });
    return {
      exercisesWithHistory: exHistoryKeys.length,
      historyEntries: historyEntries,
      dailyCheckins: Object.keys(state.dailyCheckins || {}).length,
      weeklyArchive: (state.weeklyArchive || []).length
    };
  }

  function importBackupJson(rawText) {
    let parsed;
    try {
      parsed = JSON.parse(rawText);
    } catch (e) {
      return { ok: false, message: 'El archivo no tiene formato JSON válido.' };
    }

    if (!parsed || typeof parsed !== 'object') {
      return { ok: false, message: 'El contenido del archivo está vacío o dañado.' };
    }

    // Formato de copia de seguridad v1 de GymTracker PWA
    if (parsed.app === 'GymTrackerTactico' && parsed.data && typeof parsed.data === 'object') {
      const restored = normalizeState(parsed.data);
      saveState(restored);
      return {
        ok: true,
        type: 'pwa_backup',
        state: restored,
        counts: countStats(restored),
        message: 'Copia de seguridad restaurada correctamente.'
      };
    }

    // Detección directa de estado interno PWA
    if (parsed.sessionExercises || parsed.exerciseHistory || parsed.dailyCheckins) {
      const restored = normalizeState(parsed);
      saveState(restored);
      return {
        ok: true,
        type: 'pwa_backup',
        state: restored,
        counts: countStats(restored),
        message: 'Datos restaurados correctamente.'
      };
    }

    // Detección automática del formato del HTML anterior (gymtracker_tactico_vacaciones_v1)
    if (parsed.exercises && typeof parsed.exercises === 'object') {
      const current = loadState();
      const res = migrateFromLegacyData(current, parsed, getTodayKey());
      current.legacyMigration.status = 'manual';
      saveState(current);
      return {
        ok: true,
        type: 'legacy_html',
        state: current,
        counts: countStats(current),
        message:
          'Datos del HTML anterior migrados (' +
          res.exerciseCount +
          ' ejercicios, ' +
          res.historyCount +
          ' semanas). Proteína, medicamento y sueño del día se mantienen vacíos.'
      };
    }

    return {
      ok: false,
      message: 'No se reconoce el formato de este archivo de respaldo.'
    };
  }

  function archiveWeekAndResetSets(state, stats, dateKey) {
    const key = dateKey || getTodayKey();
    const checkin = getDailyCheckin(state, key);

    const entry = {
      date: key,
      pct: stats && typeof stats.pct === 'number' ? stats.pct : 0,
      doneSets: stats && typeof stats.doneSets === 'number' ? stats.doneSets : 0,
      totalSets: stats && typeof stats.totalSets === 'number' ? stats.totalSets : 0,
      forearm: checkin.forearm || '',
      hip: checkin.hip || '',
      condition: state.physicalCondition
    };

    state.weeklyArchive.unshift(entry);
    if (state.weeklyArchive.length > 52) {
      state.weeklyArchive.length = 52;
    }

    // Reinicia marcas de la semana manteniendo los pesos registrados y TODO el historial por ejercicio
    Object.keys(state.sessionExercises).forEach((exId) => {
      const rec = state.sessionExercises[exId];
      if (!rec || !Array.isArray(rec.sets)) return;
      rec.sets = rec.sets.map((s) => ({
        done: false,
        weight: rec.targetWeightOverride !== null && rec.targetWeightOverride !== '' ? String(rec.targetWeightOverride) : (s.weight || ''),
        reps: ''
      }));
      rec.rpe = '';
      rec.pain = 0;
      rec.suspended = false;
      rec.adjustedSetCount = null;
      rec.targetWeightOverride = null;
    });

    state.proposalDecisions = {};
    state.deloadWeekActive = false;
    saveState(state);
    return entry;
  }

  window.GT.STORAGE = {
    STORAGE_KEY,
    LEGACY_KEY,
    DEFAULT_THRESHOLDS,
    getTodayKey,
    getTodayDayId,
    createEmptyDailyCheckin,
    createDefaultState,
    normalizeState,
    getDailyCheckin,
    ensureExerciseSession,
    getEffectiveSetCount,
    syncExerciseToHistory,
    migrateFromLegacyData,
    loadState,
    saveState,
    exportBackupJson,
    importBackupJson,
    archiveWeekAndResetSets,
    countStats
  };
})();

/* Motor de reglas de seguridad y autoajuste editable (sin IA ni diagnóstico médico). */
(function () {
  window.GT = window.GT || {};

  function getThresholds(state) {
    const defaults = window.GT.STORAGE.DEFAULT_THRESHOLDS;
    return Object.assign({}, defaults, (state && state.thresholds) || {});
  }

  function roundToStepNearest(value, step) {
    const s = Number(step) > 0 ? Number(step) : 2.5;
    return Math.round(value / s) * s;
  }

  function roundToStepUp(value, step) {
    const s = Number(step) > 0 ? Number(step) : 2.5;
    return Math.ceil((value - 1e-9) / s) * s;
  }

  function cleanNumber(num) {
    return Math.round(num * 100) / 100;
  }

  function getIsoWeekKey(dateStr) {
    const parts = String(dateStr || '').split('-');
    if (parts.length !== 3) return String(dateStr || '');
    const d = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
    if (isNaN(d.getTime())) return String(dateStr || '');
    const dayNum = (d.getDay() + 6) % 7;
    d.setDate(d.getDate() - dayNum + 3);
    const firstThursday = new Date(d.getFullYear(), 0, 4);
    const firstDayNum = (firstThursday.getDay() + 6) % 7;
    firstThursday.setDate(firstThursday.getDate() - firstDayNum + 3);
    const week = 1 + Math.round((d.getTime() - firstThursday.getTime()) / (7 * 24 * 60 * 60 * 1000));
    return d.getFullYear() + '-W' + String(week).padStart(2, '0');
  }

  function buildActiveDayPlan(dayId, state, dateKey) {
    const DATA = window.GT.DATA;
    const key = dateKey || window.GT.STORAGE.getTodayKey();
    const baseDay = DATA.WORKOUT_PLAN.find((d) => d.id === dayId) || DATA.WORKOUT_PLAN[0];
    const mode = state.tacticalMode || 'normal';
    const banners = [];

    let dayMeta = {
      id: baseDay.id,
      shortName: baseDay.shortName,
      name: baseDay.name,
      title: baseDay.title,
      focus: baseDay.focus,
      duration: baseDay.duration,
      isIntenseDay: Boolean(baseDay.isIntenseDay),
      mode: mode
    };

    let baseExercises = baseDay.exercises.slice();

    // Modos Marcha y Desfile reemplazan el día por los protocolos exactos del TSX v8
    if (mode === 'marcha') {
      const m = DATA.TACTICAL_MODES.marcha;
      dayMeta = {
        id: baseDay.id,
        shortName: baseDay.shortName,
        name: baseDay.name,
        title: m.title,
        focus: m.focus,
        duration: m.duration,
        isIntenseDay: false,
        mode: 'marcha'
      };
      baseExercises = m.exercises.slice();
      banners.push({
        type: 'sos-marcha',
        title: 'Modo Marcha activo (S.O.S. 30 kg)',
        text: 'Se reemplazó la sesión normal por descompresión lumbar y tren superior sin carga axial.'
      });
    } else if (mode === 'desfile') {
      const d = DATA.TACTICAL_MODES.desfile;
      dayMeta = {
        id: baseDay.id,
        shortName: baseDay.shortName,
        name: baseDay.name,
        title: d.title,
        focus: d.focus,
        duration: d.duration,
        isIntenseDay: false,
        mode: 'desfile'
      };
      baseExercises = d.exercises.slice();
      banners.push({
        type: 'sos-desfile',
        title: 'Modo Ensayo Desfile activo',
        text: 'Se reemplazó la sesión normal por descarga de gemelos y trabajo postural sentado.'
      });
    }

    // Inyección del módulo Kine (TSX v8) sin duplicar activación genérica
    let kineExercises = [];
    if (state.showKine) {
      const protoKeys = DATA.getKineProtocolsForDay(dayId, mode);
      protoKeys.forEach((pKey) => {
        const proto = DATA.KINE_PROTOCOLS[pKey];
        if (proto) {
          kineExercises = kineExercises.concat(proto.exercises);
        }
      });

      if (mode === 'normal') {
        const dropCadera = protoKeys.includes('cadera');
        const dropEscapular = protoKeys.includes('escapular');
        baseExercises = baseExercises.filter((ex) => {
          if (dropCadera && ex.block === 'Cadera') return false;
          if (dropEscapular && ex.block === 'Kine') return false;
          return true;
        });
      }
    }

    // REGLA DE SEGURIDAD 1: En Marcha o Desfile NO se agrega Pista, intervalos ni pierna pesada
    let trackExercises = [];
    let trackBlockedReason = null;
    let needsDoubleSessionConfirmation = false;
    let doubleSessionInfo = null;

    if (state.showTrack) {
      if (mode === 'marcha' || mode === 'desfile') {
        trackBlockedReason =
          'Bloqueado por seguridad: en modo ' +
          (mode === 'marcha' ? 'Marcha' : 'Desfile') +
          ' no se agrega Pista, intervalos ni pierna pesada, aunque el módulo esté activado.';
        banners.push({
          type: 'safety-block',
          title: 'Pista bloqueada por modo ' + (mode === 'marcha' ? 'Marcha' : 'Desfile'),
          text: trackBlockedReason
        });
      } else {
        const trackProto = DATA.getTrackProtocolForDay(dayId);
        const confirmKey = key + ':' + dayId;
        const confirmed = Boolean(
          state.confirmedDoubleSessionDates && state.confirmedDoubleSessionDates[confirmKey]
        );

        // REGLA DE SEGURIDAD 2: No apilar dos sesiones intensas en el mismo día sin avisar y pedir confirmación
        if (baseDay.isIntenseDay && !confirmed) {
          needsDoubleSessionConfirmation = true;
          doubleSessionInfo = {
            confirmKey: confirmKey,
            dayName: baseDay.name,
            trackTitle: trackProto.blockTitle,
            isTrackIntense: Boolean(trackProto.isIntense)
          };
          banners.push({
            type: 'double-session',
            title: 'Aviso: dos sesiones en el mismo día',
            text:
              baseDay.name +
              ' ya tiene una sesión principal intensa. Confirma explícitamente si deseas agregar "' +
              trackProto.blockTitle +
              '".',
            confirmKey: confirmKey
          });
        } else {
          trackExercises = trackProto.exercises.slice();
        }
      }
    }

    const exercises = [].concat(trackExercises, kineExercises, baseExercises);

    return {
      dayMeta: dayMeta,
      exercises: exercises,
      banners: banners,
      needsDoubleSessionConfirmation: needsDoubleSessionConfirmation,
      doubleSessionInfo: doubleSessionInfo,
      trackBlockedReason: trackBlockedReason
    };
  }

  function computeAverageReps(entry) {
    if (!entry || !Array.isArray(entry.sets)) return null;
    const nums = entry.sets
      .filter((s) => s && s.done && s.reps !== '' && !isNaN(Number(s.reps)))
      .map((s) => Number(s.reps));
    if (nums.length === 0) return null;
    return nums.reduce((acc, v) => acc + v, 0) / nums.length;
  }

  function computeMaxWeight(entry) {
    if (!entry || !Array.isArray(entry.sets)) return null;
    const nums = entry.sets
      .filter((s) => s && s.weight !== '' && !isNaN(Number(s.weight)))
      .map((s) => Number(s.weight));
    if (nums.length === 0) return null;
    return Math.max.apply(null, nums);
  }

  function detectMultiWeekDeloadNeed(state, thresholds) {
    const neededWeeks = Math.max(2, Number(thresholds.weeksForDeload) || 2);
    const weekStats = {};

    // Agrupar entradas por semana calendario ISO
    Object.keys(state.exerciseHistory || {}).forEach((exId) => {
      const list = state.exerciseHistory[exId];
      if (!Array.isArray(list)) return;
      list.forEach((entry) => {
        if (!entry || !entry.date) return;
        const wk = getIsoWeekKey(entry.date);
        if (!weekStats[wk]) {
          weekStats[wk] = { fatigueCount: 0, entryCount: 0, perfScoreSum: 0, perfCount: 0 };
        }
        weekStats[wk].entryCount += 1;
        if (entry.condition === 'fatiga' || entry.condition === 'molestia') {
          weekStats[wk].fatigueCount += 1;
        }
        const maxW = computeMaxWeight(entry);
        const avgR = computeAverageReps(entry);
        if (avgR !== null) {
          const score = maxW !== null && maxW > 0 ? maxW * avgR : avgR;
          weekStats[wk].perfScoreSum += score;
          weekStats[wk].perfCount += 1;
        }
      });
    });

    (state.weeklyArchive || []).forEach((w) => {
      if (!w || !w.date) return;
      const wk = getIsoWeekKey(w.date);
      if (!weekStats[wk]) {
        weekStats[wk] = { fatigueCount: 0, entryCount: 0, perfScoreSum: 0, perfCount: 0 };
      }
      if (w.condition === 'fatiga' || w.condition === 'molestia') {
        weekStats[wk].fatigueCount += 1;
      }
    });

    const weekKeys = Object.keys(weekStats).sort();
    if (weekKeys.length < neededWeeks) return { needed: false, reason: '' };

    const recent = weekKeys.slice(-neededWeeks);
    const allFatigue = recent.every((wk) => weekStats[wk].fatigueCount > 0);
    if (allFatigue) {
      return {
        needed: true,
        reason:
          'Se registró fatiga o molestia en ' +
          neededWeeks +
          ' semanas seguidas (' +
          recent.join(', ') +
          ').'
      };
    }

    // Verificar tendencia a la baja en rendimiento promedio
    if (recent.length >= neededWeeks && recent.every((wk) => weekStats[wk].perfCount > 0)) {
      const avgs = recent.map((wk) => weekStats[wk].perfScoreSum / weekStats[wk].perfCount);
      let strictlyFalling = true;
      for (let i = 1; i < avgs.length; i++) {
        if (!(avgs[i] < avgs[i - 1])) {
          strictlyFalling = false;
          break;
        }
      }
      if (strictlyFalling) {
        return {
          needed: true,
          reason:
            'El rendimiento promedio bajó durante ' +
            neededWeeks +
            ' semanas seguidas (' +
            recent.join(', ') +
            ').'
        };
      }
    }

    return { needed: false, reason: '' };
  }

  function evaluateSessionProposals(state, activePlan, dateKey) {
    const t = getThresholds(state);
    const proposals = [];
    const key = dateKey || window.GT.STORAGE.getTodayKey();

    if (state.physicalCondition === 'fatiga') {
      const id = 'session-fatigue-' + key + '-' + activePlan.dayMeta.id;
      const reduceBy = Math.max(1, Number(t.fatigueSetsReduction) || 1);
      proposals.push({
        id: id,
        type: 'fatigue_reduce_sets',
        title: 'Quitar ' + reduceBy + (reduceBy === 1 ? ' serie' : ' series') + ' por ejercicio y no subir cargas',
        reason:
          'Marcaste estado físico "Fatiga". Mientras dure la fatiga no se proponen subidas de peso.',
        originType: 'preference',
        originLabel: 'Preferencia editable (punto de partida)',
        payload: { reduceBy: reduceBy, exerciseIds: activePlan.exercises.map((e) => e.id) },
        decision: state.proposalDecisions[id] || null
      });
    }

    if (state.physicalCondition === 'molestia') {
      const id = 'session-golpe-' + key;
      proposals.push({
        id: id,
        type: 'injury_warning',
        title: 'Suspender ejercicios que afecten la zona y evaluar profesionalmente',
        reason:
          'Marcaste "Golpe" o molestia. El dolor manda sobre cualquier progresión: no se proponen subidas de carga y esta app no diagnostica.',
        originType: 'safety',
        originLabel: 'Regla de seguridad',
        payload: {},
        decision: state.proposalDecisions[id] || null
      });
    }

    const deloadCheck = detectMultiWeekDeloadNeed(state, t);
    if (deloadCheck.needed && !state.deloadWeekActive) {
      const id = 'session-deload-' + getIsoWeekKey(key);
      proposals.push({
        id: id,
        type: 'deload_week',
        title: 'Proponer una semana suave',
        reason: deloadCheck.reason,
        originType: 'preference',
        originLabel: 'Preferencia editable (punto de partida)',
        payload: {},
        decision: state.proposalDecisions[id] || null
      });
    }

    return proposals;
  }

  function evaluateExerciseProposal(ex, sessionRec, historyList, state, dateKey) {
    const t = getThresholds(state);
    const key = dateKey || window.GT.STORAGE.getTodayKey();
    const pain = Number(sessionRec.pain) || 0;
    const effCount = window.GT.STORAGE.getEffectiveSetCount(ex, sessionRec);
    const activeSets = sessionRec.sets.slice(0, effCount);
    const alternatives = window.GT.DATA.SAFE_ALTERNATIVES_BY_ZONE[ex.zone] || window.GT.DATA.SAFE_ALTERNATIVES_BY_ZONE.general;

    // Prioridad 1: Dolor >= umbral (default 4) o estado Golpe -> suspender + alternativa + evaluación profesional
    if (pain >= t.painSuspendThreshold || state.physicalCondition === 'molestia') {
      const id = 'ex-suspend-' + ex.id + '-' + key + '-' + pain + '-' + state.physicalCondition;
      return {
        id: id,
        type: 'suspend_pain',
        title: 'Suspender este ejercicio hoy',
        reason:
          pain >= t.painSuspendThreshold
            ? 'Dolor registrado: ' + pain + '/10 (umbral: ' + t.painSuspendThreshold + ' o más). Se sugiere evaluación profesional. Esta app no diagnostica ni cambia indicaciones médicas o de medicamentos.'
            : 'Estado físico marcado como "Golpe". Evita cargar zonas sensibles, ofrece alternativa y sugiere evaluación profesional.',
        alternatives: alternatives,
        originType: 'safety',
        originLabel: 'Regla de seguridad (el dolor manda)',
        payload: { exerciseId: ex.id },
        decision: state.proposalDecisions[id] || null
      };
    }

    // Prioridad 2: Cualquier dolor leve (1 a 3) bloquea subidas de carga
    if (pain > 0) {
      const id = 'ex-painguard-' + ex.id + '-' + key + '-' + pain;
      return {
        id: id,
        type: 'pain_guard',
        title: 'No subir carga hoy',
        reason:
          'Dolor leve registrado: ' + pain + '/10. El dolor manda sobre cualquier progresión, por lo que no se propone aumentar el peso.',
        alternatives: alternatives,
        originType: 'safety',
        originLabel: 'Regla de seguridad (el dolor manda)',
        payload: { exerciseId: ex.id },
        decision: state.proposalDecisions[id] || null
      };
    }

    // Prioridad 3: Fatiga o semana suave bloquean progresión de carga
    if (state.physicalCondition === 'fatiga' || state.deloadWeekActive) {
      return null;
    }

    const hist = Array.isArray(historyList) ? historyList : [];
    const requiredBelow = Math.max(2, Number(t.sessionsBelowRangeToDecrease) || 2);

    // Prioridad 4: Dos sesiones seguidas bajo el rango -> bajar peso 5 a 10 %
    if (ex.repMin !== null && ex.repMin !== undefined && hist.length >= requiredBelow) {
      const recentSessions = hist
        .filter((h) => h && Array.isArray(h.sets) && h.sets.some((s) => s.done && s.reps !== '' && !isNaN(Number(s.reps))))
        .slice(-requiredBelow);

      if (recentSessions.length === requiredBelow) {
        const allBelowRange = recentSessions.every((h) => {
          const doneWithReps = h.sets.filter((s) => s.done && s.reps !== '' && !isNaN(Number(s.reps)));
          return doneWithReps.length > 0 && doneWithReps.every((s) => Number(s.reps) < ex.repMin);
        });

        const latestWeight = computeMaxWeight(recentSessions[recentSessions.length - 1]);
        if (allBelowRange && latestWeight !== null && latestWeight > 0) {
          const avgDropPct = (Number(t.decreasePctMin) + Number(t.decreasePctMax)) / 2;
          const step = Number(t.minWeightIncrementKg) > 0 ? Number(t.minWeightIncrementKg) : 2.5;
          const rawNew = latestWeight * (1 - avgDropPct / 100);
          let proposedWeight = cleanNumber(roundToStepNearest(rawNew, step));
          if (proposedWeight >= latestWeight) {
            proposedWeight = cleanNumber(Math.max(0, latestWeight - step));
          }
          const minTarget = cleanNumber(latestWeight * (1 - Number(t.decreasePctMax) / 100));
          const maxTarget = cleanNumber(latestWeight * (1 - Number(t.decreasePctMin) / 100));
          const id = 'ex-decrease-' + ex.id + '-' + key + '-' + proposedWeight;
          return {
            id: id,
            type: 'decrease',
            title: 'Bajar peso a ' + proposedWeight + ' kg',
            reason:
              requiredBelow +
              ' sesiones seguidas bajo el mínimo (' +
              ex.repMin +
              ' reps). Rango sugerido: bajar ' +
              t.decreasePctMin +
              '–' +
              t.decreasePctMax +
              ' % (' +
              minTarget +
              '–' +
              maxTarget +
              ' kg).',
            originType: 'preference',
            originLabel: 'Preferencia editable (punto de partida)',
            payload: { exerciseId: ex.id, proposedWeight: proposedWeight },
            decision: state.proposalDecisions[id] || null
          };
        }
      }
    }

    // Evaluar desempeño de la sesión actual para reglas 1 y 2
    if (ex.repMin === null || ex.repMax === null || ex.isTimedOrDistance) {
      return null;
    }

    const allDone = activeSets.length > 0 && activeSets.every((s) => s.done);
    if (!allDone) return null;

    const allRepsEntered = activeSets.every((s) => s.reps !== '' && !isNaN(Number(s.reps)));
    if (!allRepsEntered) return null;

    const allAtMax = activeSets.every((s) => Number(s.reps) >= ex.repMax);
    const allInRange = activeSets.every((s) => Number(s.reps) >= ex.repMin);
    const rpeVal = sessionRec.rpe !== '' && sessionRec.rpe !== null ? Number(sessionRec.rpe) : null;

    // Prioridad 5 (Regla 1): Todas las series en el máximo, esfuerzo <= umbral (8), sin dolor -> subir 2–5 % o carga mínima
    if (allAtMax && rpeVal !== null && rpeVal <= Number(t.maxRpeToIncrease)) {
      const weights = activeSets
        .filter((s) => s.weight !== '' && !isNaN(Number(s.weight)))
        .map((s) => Number(s.weight));
      const baseWeight = weights.length > 0 ? Math.max.apply(null, weights) : 0;
      const step = Number(t.minWeightIncrementKg) > 0 ? Number(t.minWeightIncrementKg) : 2.5;

      let proposedWeight;
      let title;
      let detail;
      if (baseWeight > 0) {
        const minPctW = baseWeight * (1 + Number(t.increasePctMin) / 100);
        const maxPctW = baseWeight * (1 + Number(t.increasePctMax) / 100);
        proposedWeight = cleanNumber(roundToStepUp(minPctW, step));
        if (proposedWeight <= baseWeight) {
          proposedWeight = cleanNumber(baseWeight + step);
        }
        title = 'Subir peso a ' + proposedWeight + ' kg';
        detail =
          'Rango ' +
          t.increasePctMin +
          '–' +
          t.increasePctMax +
          ' % (' +
          cleanNumber(minPctW) +
          '–' +
          cleanNumber(maxPctW) +
          ' kg) o carga mínima (' +
          step +
          ' kg).';
      } else {
        proposedWeight = cleanNumber(step);
        title = 'Sumar ' + proposedWeight + ' kg (o carga mínima disponible)';
        detail = 'Si es peso corporal (ej. dominadas o fondos), puedes mantener peso corporal o añadir ' + step + ' kg de lastre.';
      }

      const id = 'ex-increase-' + ex.id + '-' + key + '-' + proposedWeight;
      return {
        id: id,
        type: 'increase',
        title: title,
        reason:
          'Completaste todas las series en el máximo (' +
          ex.repMax +
          ' reps), esfuerzo ' +
          rpeVal +
          '/10 (≤ ' +
          t.maxRpeToIncrease +
          ') y sin dolor. ' +
          detail,
        originType: 'preference',
        originLabel: 'Preferencia editable (punto de partida)',
        payload: { exerciseId: ex.id, proposedWeight: proposedWeight },
        decision: state.proposalDecisions[id] || null
      };
    }

    // Prioridad 6 (Regla 2): Completo dentro del rango -> mantener peso y buscar +1 repetición
    if (allInRange) {
      const id = 'ex-maintain-' + ex.id + '-' + key;
      return {
        id: id,
        type: 'maintain_add_rep',
        title: 'Mantener peso y buscar una repetición más',
        reason:
          'Completaste todas las series dentro del rango (' +
          ex.repMin +
          (ex.repMax !== ex.repMin ? '–' + ex.repMax : '') +
          ' reps)' +
          (rpeVal === null
            ? '. Registra tu esfuerzo (1 a 10) si quieres evaluar subida de carga.'
            : ' con esfuerzo ' + rpeVal + '/10.'),
        originType: 'preference',
        originLabel: 'Preferencia editable (punto de partida)',
        payload: { exerciseId: ex.id },
        decision: state.proposalDecisions[id] || null
      };
    }

    return null;
  }

  function applyProposalDecision(state, proposal, decision, ex) {
    if (!proposal || !proposal.id) return;
    if (decision !== 'accepted' && decision !== 'rejected') return;

    state.proposalDecisions[proposal.id] = decision;

    if (decision !== 'accepted') return;

    if (proposal.type === 'fatigue_reduce_sets' && proposal.payload) {
      const reduceBy = Math.max(1, Number(proposal.payload.reduceBy) || 1);
      const ids = Array.isArray(proposal.payload.exerciseIds) ? proposal.payload.exerciseIds : [];
      ids.forEach((exId) => {
        const targetEx = window.GT.DATA.findExerciseById(exId);
        if (!targetEx || targetEx.sets <= 1) return;
        const rec = window.GT.STORAGE.ensureExerciseSession(state, targetEx);
        rec.adjustedSetCount = Math.max(1, targetEx.sets - reduceBy);
      });
    } else if (proposal.type === 'deload_week') {
      state.deloadWeekActive = true;
    } else if (proposal.type === 'suspend_pain' && ex) {
      const rec = window.GT.STORAGE.ensureExerciseSession(state, ex);
      rec.suspended = true;
    } else if ((proposal.type === 'increase' || proposal.type === 'decrease') && ex && proposal.payload) {
      const rec = window.GT.STORAGE.ensureExerciseSession(state, ex);
      const nextW = String(proposal.payload.proposedWeight);
      rec.targetWeightOverride = nextW;
      rec.sets = rec.sets.map((s) => ({
        done: s.done,
        weight: s.done ? s.weight : nextW,
        reps: s.reps
      }));
    }
  }

  window.GT.RULES = {
    getThresholds,
    getIsoWeekKey,
    buildActiveDayPlan,
    evaluateSessionProposals,
    evaluateExerciseProposal,
    applyProposalDecision
  };
})();

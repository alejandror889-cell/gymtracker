/* Controlador principal de GymTracker Táctico (Fase 1 PWA, 100 % offline, con miniclips locales). */
(function () {
  const DATA = window.GT.DATA;
  const GUIDES = window.GT.GUIDES;
  const CLIPS = window.GT.CLIPS;
  const STORAGE = window.GT.STORAGE;
  const RULES = window.GT.RULES;
  const TIMER = window.GT.TIMER;
  const CHARTS = window.GT.CHARTS;

  let appState = null;
  let currentModal = null;
  let historyModalExerciseId = null;
  let historyChartMetric = 'maxWeight';
  let guideModalExerciseId = null;
  let guideModalClipIndex = 0;
  let guideModalPlayer = null;
  let openGuides = {}; // { [exId]: { clipIdx: 0, playing: true, speed: 1 } }
  let panelExpanded = true;
  let timerExpanded = false;
  let archiveConfirmStep = false;
  let toastTimeout = null;
  let alarmClearTimeout = null;

  const UI_PREF_KEY = 'gymtracker_tactico_ui_v2';

  function loadUiPrefs() {
    try {
      const raw = localStorage.getItem(UI_PREF_KEY);
      if (!raw) return { quickstartDismissed: false, panelExpanded: true };
      const p = JSON.parse(raw);
      return {
        quickstartDismissed: Boolean(p.quickstartDismissed),
        panelExpanded: p.panelExpanded === undefined ? true : Boolean(p.panelExpanded)
      };
    } catch (e) {
      return { quickstartDismissed: false, panelExpanded: true };
    }
  }

  function saveUiPrefs(patch) {
    try {
      const curr = loadUiPrefs();
      localStorage.setItem(UI_PREF_KEY, JSON.stringify(Object.assign({}, curr, patch)));
    } catch (e) {
      // Ignorar
    }
  }

  function registerServiceWorker() {
    if (
      typeof navigator !== 'undefined' &&
      'serviceWorker' in navigator &&
      (location.protocol === 'https:' || location.protocol === 'http:')
    ) {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    }
  }

  function escapeHtml(str) {
    return String(str === null || str === undefined ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  function showToast(msg, icon) {
    const el = document.getElementById('toast');
    const msgEl = document.getElementById('toast-msg');
    const iconEl = document.getElementById('toast-icon');
    if (!el || !msgEl || !iconEl) return;
    msgEl.textContent = msg;
    iconEl.textContent = icon || '✅';
    el.classList.add('show');
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
      el.classList.remove('show');
    }, 2600);
  }

  function updateOfflineBadge() {
    const chip = document.getElementById('offline-chip');
    if (!chip) return;
    if (navigator.onLine === false) {
      chip.textContent = 'Sin red';
      chip.classList.add('is-offline');
    } else {
      chip.textContent = 'Offline';
      chip.classList.remove('is-offline');
    }
  }

  function updateWakeLockUI(active, reason) {
    const dot = document.getElementById('wakelock-dot');
    const txt = document.getElementById('wakelock-text');
    const toggle = document.getElementById('wakelock-toggle');
    if (toggle) toggle.checked = Boolean(appState.wakeLockEnabled);
    if (dot) dot.classList.toggle('active', Boolean(active));
    if (txt) {
      if (active) txt.textContent = 'Activa';
      else if (reason === 'unsupported') txt.textContent = 'N/D';
      else txt.textContent = 'Pantalla';
    }
  }

  function getDayStats(dayId) {
    const plan = RULES.buildActiveDayPlan(dayId, appState, STORAGE.getTodayKey());
    let totalSets = 0;
    let doneSets = 0;
    plan.exercises.forEach((ex) => {
      const rec = STORAGE.ensureExerciseSession(appState, ex);
      const effCount = STORAGE.getEffectiveSetCount(ex, rec);
      totalSets += effCount;
      doneSets += rec.sets.slice(0, effCount).filter((s) => s.done).length;
    });
    const pct = totalSets === 0 ? 0 : Math.round((doneSets / totalSets) * 100);
    return { totalSets, doneSets, pct, plan };
  }

  function getGlobalStats() {
    let totalSets = 0;
    let doneSets = 0;
    DATA.WORKOUT_PLAN.forEach((day) => {
      day.exercises.forEach((ex) => {
        const rec = STORAGE.ensureExerciseSession(appState, ex);
        const effCount = STORAGE.getEffectiveSetCount(ex, rec);
        totalSets += effCount;
        doneSets += rec.sets.slice(0, effCount).filter((s) => s.done).length;
      });
    });
    const pct = totalSets === 0 ? 0 : Math.round((doneSets / totalSets) * 100);
    return { totalSets, doneSets, pct };
  }

  function renderGlobalProgress() {
    const g = getGlobalStats();
    document.getElementById('global-progress-text').textContent =
      g.pct + '% (' + g.doneSets + '/' + g.totalSets + ' series)';
    document.getElementById('global-progress-bar').style.width = g.pct + '%';
  }

  function renderDayTabs() {
    const todayId = STORAGE.getTodayDayId();
    const container = document.getElementById('day-tabs');
    container.innerHTML = DATA.WORKOUT_PLAN.map((day) => {
      const isActive = day.id === appState.activeDayId;
      const isToday = day.id === todayId;
      let total = 0;
      let done = 0;
      day.exercises.forEach((ex) => {
        const rec = STORAGE.ensureExerciseSession(appState, ex);
        const eff = STORAGE.getEffectiveSetCount(ex, rec);
        total += eff;
        done += rec.sets.slice(0, eff).filter((s) => s.done).length;
      });
      const pct = total === 0 ? 0 : Math.round((done / total) * 100);
      const isDone = pct === 100 && total > 0;
      return (
        '<button type="button" class="day-tab ' + (isActive ? 'active' : '') + '" data-action="select-day" data-day="' + day.id + '">' +
        (isToday ? '<span class="day-tab-today" title="Hoy"></span>' : '') +
        '<span class="day-tab-name">' + escapeHtml(day.shortName) + (isDone ? ' ✓' : '') + '</span>' +
        '<span class="day-tab-pct">' + pct + '%</span>' +
        '<span class="day-tab-bar"><span class="day-tab-bar-fill ' + (isDone ? 'done' : '') + '" style="width:' + pct + '%"></span></span>' +
        '</button>'
      );
    }).join('');
  }

  function renderPanelControls() {
    document.querySelectorAll('#tactical-mode-group .seg-btn').forEach((btn) => {
      const val = btn.getAttribute('data-value');
      btn.className = 'seg-btn';
      if (val === appState.tacticalMode) {
        if (val === 'marcha') btn.classList.add('active-marcha');
        else if (val === 'desfile') btn.classList.add('active-desfile');
        else btn.classList.add('active');
      }
    });

    document.querySelectorAll('#physical-condition-group .seg-btn').forEach((btn) => {
      const val = btn.getAttribute('data-value');
      btn.className = 'seg-btn';
      if (val === appState.physicalCondition) {
        if (val === 'fatiga') btn.classList.add('active-fatiga');
        else if (val === 'molestia') btn.classList.add('active-molestia');
        else btn.classList.add('active');
      }
    });

    const kineBtn = document.getElementById('btn-toggle-kine');
    kineBtn.textContent = appState.showKine ? 'KINE ON' : 'KINE OFF';
    kineBtn.className = 'mod-btn' + (appState.showKine ? ' kine-on' : '');

    const trackBtn = document.getElementById('btn-toggle-track');
    trackBtn.textContent = appState.showTrack ? 'PISTA ON' : 'PISTA OFF';
    trackBtn.className = 'mod-btn' + (appState.showTrack ? ' track-on' : '');

    // Resumen en píldoras siempre visible arriba del panel
    const pills = [];
    if (appState.tacticalMode === 'marcha') pills.push('<span class="sum-pill danger">Marcha 30kg</span>');
    else if (appState.tacticalMode === 'desfile') pills.push('<span class="sum-pill warn">Desfile</span>');
    else pills.push('<span class="sum-pill ok">Día Normal</span>');

    if (appState.physicalCondition === 'fatiga') pills.push('<span class="sum-pill warn">Fatiga</span>');
    else if (appState.physicalCondition === 'molestia') pills.push('<span class="sum-pill danger">Golpe</span>');
    else pills.push('<span class="sum-pill ok">Óptimo</span>');

    if (appState.showKine) pills.push('<span class="sum-pill blue">Kine ON</span>');
    if (appState.showTrack) pills.push('<span class="sum-pill warn">Pista ON</span>');
    document.getElementById('panel-summary-pills').innerHTML = pills.join('');

    const bodyEl = document.getElementById('panel-controls-body');
    const toggleBtn = document.getElementById('btn-toggle-panel');
    bodyEl.classList.toggle('hidden', !panelExpanded);
    toggleBtn.textContent = panelExpanded ? 'Ocultar' : 'Cambiar';
    toggleBtn.setAttribute('aria-expanded', panelExpanded ? 'true' : 'false');
  }

  function renderAlerts(activePlan, dateKey) {
    const container = document.getElementById('alerts-container');
    const parts = [];

    if (appState.deloadWeekActive) {
      parts.push(
        '<div class="alert-card alert-pref">' +
        '<span class="tag-origin preference">Preferencia activa</span>' +
        '<h3>Semana suave activada</h3>' +
        '<p>Mientras esté activa no se proponen subidas de carga. Puedes desactivarla en Ajustes.</p>' +
        '</div>'
      );
    }

    activePlan.banners.forEach((b) => {
      if (b.type === 'safety-block') {
        parts.push(
          '<div class="alert-card alert-safety">' +
          '<span class="tag-origin safety">Regla de seguridad</span>' +
          '<h3>' + escapeHtml(b.title) + '</h3>' +
          '<p>' + escapeHtml(b.text) + '</p>' +
          '</div>'
        );
      } else if (b.type === 'double-session') {
        parts.push(
          '<div class="alert-card alert-warn">' +
          '<span class="tag-origin safety">Regla de seguridad</span>' +
          '<h3>' + escapeHtml(b.title) + '</h3>' +
          '<p>' + escapeHtml(b.text) + '</p>' +
          '<div class="alert-actions">' +
          '<button type="button" class="decision-btn decision-confirm-danger" data-action="confirm-double-session" data-key="' + escapeHtml(b.confirmKey) + '">Confirmar y agregar Pista</button>' +
          '<button type="button" class="decision-btn decision-reject" data-action="toggle-track">Mantener sin Pista</button>' +
          '</div>' +
          '</div>'
        );
      } else {
        parts.push(
          '<div class="alert-card alert-sos">' +
          '<h3>' + escapeHtml(b.title) + '</h3>' +
          '<p>' + escapeHtml(b.text) + '</p>' +
          '</div>'
        );
      }
    });

    const sessionProps = RULES.evaluateSessionProposals(appState, activePlan, dateKey);
    sessionProps.forEach((p) => {
      const cls = p.originType === 'safety' ? 'alert-safety' : 'alert-pref';
      const decisionHtml = p.decision
        ? '<div class="decision-state ' + (p.decision === 'rejected' ? 'rejected' : '') + '">' +
          (p.decision === 'accepted' ? '✓ Propuesta aceptada' : 'Propuesta rechazada') +
          '</div>'
        : '<div class="alert-actions">' +
          '<button type="button" class="decision-btn decision-accept" data-action="decide-session-proposal" data-id="' + escapeHtml(p.id) + '" data-decision="accepted">Aceptar</button>' +
          '<button type="button" class="decision-btn decision-reject" data-action="decide-session-proposal" data-id="' + escapeHtml(p.id) + '" data-decision="rejected">Rechazar</button>' +
          '</div>';
      parts.push(
        '<div class="alert-card ' + cls + '">' +
        '<span class="tag-origin ' + escapeHtml(p.originType) + '">' + escapeHtml(p.originLabel) + '</span>' +
        '<h3>' + escapeHtml(p.title) + '</h3>' +
        '<p>' + escapeHtml(p.reason) + '</p>' +
        decisionHtml +
        '</div>'
      );
    });

    container.innerHTML = parts.join('');
  }

  function renderProposalHtml(ex, proposal) {
    if (!proposal) return '';
    const cardClass = proposal.originType === 'safety' ? 'alert-safety' : 'alert-pref';
    const altsHtml =
      Array.isArray(proposal.alternatives) && proposal.alternatives.length > 0 && proposal.type === 'suspend_pain'
        ? '<p style="margin-top:6px;"><strong>Alternativas seguras ya incluidas en tu plan:</strong></p>' +
          '<ul class="alts-list">' +
          proposal.alternatives.map((a) => '<li>' + escapeHtml(a) + '</li>').join('') +
          '</ul>'
        : '';

    const actionsHtml = proposal.decision
      ? '<div class="decision-state ' + (proposal.decision === 'rejected' ? 'rejected' : '') + '">' +
        (proposal.decision === 'accepted' ? '✓ Propuesta aceptada' : 'Propuesta rechazada') +
        '</div>'
      : '<div class="alert-actions">' +
        '<button type="button" class="decision-btn decision-accept" data-action="decide-ex-proposal" data-ex="' + escapeHtml(ex.id) + '" data-id="' + escapeHtml(proposal.id) + '" data-decision="accepted">Aceptar</button>' +
        '<button type="button" class="decision-btn decision-reject" data-action="decide-ex-proposal" data-ex="' + escapeHtml(ex.id) + '" data-id="' + escapeHtml(proposal.id) + '" data-decision="rejected">Rechazar</button>' +
        '</div>';

    return (
      '<div class="alert-card proposal-inline ' + cardClass + '">' +
      '<span class="tag-origin ' + escapeHtml(proposal.originType) + '">' + escapeHtml(proposal.originLabel) + '</span>' +
      '<h3>' + escapeHtml(proposal.title) + '</h3>' +
      '<p>' + escapeHtml(proposal.reason) + '</p>' +
      altsHtml +
      actionsHtml +
      '</div>'
    );
  }

  // Construcción reutilizable de la guía (inline y modal ampliado)
  function buildGuideInnerHtml(ex, guide, clipIdx, playing, speed, isModal) {
    if (!guide) {
      return '<p class="guide-summary">No hay guía cargada para este ejercicio todavía.</p>';
    }
    const clips = Array.isArray(guide.clips) ? guide.clips : [];
    const safeIdx = Math.max(0, Math.min(clips.length - 1, clipIdx || 0));
    const activeClip = clips[safeIdx] || { anim: 'recovery_breath_cycle', label: ex.name, muscle: '', tempo: '' };
    const canvasId = isModal ? 'guide-modal-canvas' : 'clip-canvas-' + ex.id;
    const scope = isModal ? 'modal' : 'inline';

    const tabsHtml =
      clips.length > 1
        ? '<div class="guide-clip-tabs">' +
          clips
            .map(
              (c, i) =>
                '<button type="button" class="guide-clip-tab ' + (i === safeIdx ? 'active' : '') + '" data-action="guide-select-clip" data-scope="' + scope + '" data-ex="' + escapeHtml(ex.id) + '" data-idx="' + i + '">' +
                escapeHtml(c.label) +
                '</button>'
            )
            .join('') +
          '</div>'
        : '';

    const stepsHtml = (guide.steps || []).map((s) => '<li>' + escapeHtml(s) + '</li>').join('');
    const tipsHtml = (guide.tips || []).map((t) => '<li>' + escapeHtml(t) + '</li>').join('');
    const avoidHtml = (guide.avoid || []).map((a) => '<li>' + escapeHtml(a) + '</li>').join('');

    return (
      tabsHtml +
      '<div class="clip-stage-wrap">' +
      '<canvas id="' + escapeHtml(canvasId) + '" class="clip-canvas" width="320" height="210" aria-label="Animación de ' + escapeHtml(activeClip.label) + '"></canvas>' +
      '</div>' +
      '<div class="clip-controls">' +
      '<div class="clip-ctrl-group">' +
      '<button type="button" class="clip-ctrl-btn ' + (playing ? '' : 'active') + '" data-action="guide-toggle-play" data-scope="' + scope + '" data-ex="' + escapeHtml(ex.id) + '">' + (playing ? '⏸ Pausar' : '▶ Ver') + '</button>' +
      '<button type="button" class="clip-ctrl-btn ' + (speed < 1 ? 'active' : '') + '" data-action="guide-toggle-speed" data-scope="' + scope + '" data-ex="' + escapeHtml(ex.id) + '">' + (speed < 1 ? '0.5× Lento ✓' : '0.5× Lento') + '</button>' +
      '<button type="button" class="clip-ctrl-btn" data-action="guide-restart" data-scope="' + scope + '" data-ex="' + escapeHtml(ex.id) + '">↺</button>' +
      '</div>' +
      (!isModal
        ? '<button type="button" class="clip-ctrl-btn expand" data-action="open-guide-modal" data-ex="' + escapeHtml(ex.id) + '">⤢ Ampliar</button>'
        : '') +
      '</div>' +
      '<p class="guide-summary">' + escapeHtml(guide.summary) + (activeClip.tempo ? ' <span class="mono" style="color:var(--amber-bright);">(' + escapeHtml(activeClip.tempo) + ')</span>' : '') + '</p>' +
      (stepsHtml
        ? '<div class="guide-block"><h5>Paso a paso</h5><ol>' + stepsHtml + '</ol></div>'
        : '') +
      (tipsHtml
        ? '<div class="guide-block tips"><h5>Tips clave para hacerlo mejor</h5><ul>' + tipsHtml + '</ul></div>'
        : '') +
      (avoidHtml
        ? '<div class="guide-block avoid"><h5>Qué evitar</h5><ul>' + avoidHtml + '</ul></div>'
        : '') +
      '<p class="guide-disclaimer">Miniclip vectorial animado localmente (100 % sin internet, sin videos externos). Si sientes dolor o dudas en rehabilitación (cadera/antebrazo), valida la técnica con un kinesiólogo o entrenador.</p>'
    );
  }

  function mountInlineGuideCanvas(exId) {
    const gState = openGuides[exId];
    if (!gState) return;
    const ex = DATA.findExerciseById(exId);
    const guide = GUIDES.getGuide(exId);
    if (!ex || !guide) return;
    const canvas = document.getElementById('clip-canvas-' + exId);
    if (!canvas) return;
    const clip = guide.clips[gState.clipIdx] || guide.clips[0];
    if (!clip) return;
    CLIPS.createPlayer(canvas, clip.anim, { playing: gState.playing, speed: gState.speed });
  }

  function mountAllVisibleGuideCanvases() {
    CLIPS.cleanupDetached();
    Object.keys(openGuides).forEach((exId) => {
      if (document.getElementById('clip-canvas-' + exId)) {
        mountInlineGuideCanvas(exId);
      }
    });
  }

  function renderExerciseCard(ex, dateKey) {
    const rec = STORAGE.ensureExerciseSession(appState, ex);
    const effCount = STORAGE.getEffectiveSetCount(ex, rec);
    const activeSets = rec.sets.slice(0, effCount);
    const allDone = activeSets.length > 0 && activeSets.every((s) => s.done);
    const meta = DATA.BLOCK_META[ex.block] || DATA.BLOCK_META.Fuerza;
    const histList = appState.exerciseHistory[ex.id] || [];
    const proposal = RULES.evaluateExerciseProposal(ex, rec, histList, appState, dateKey);
    const guide = GUIDES.getGuide(ex.id);
    const gState = openGuides[ex.id];
    const isGuideOpen = Boolean(gState);

    const setsHtml = activeSets
      .map((s, idx) => {
        const ladderHint =
          Array.isArray(ex.ladderTargets) && ex.ladderTargets[idx] !== undefined
            ? 'obj ' + ex.ladderTargets[idx]
            : ex.isTimedOrDistance
            ? 'tiempo'
            : 'reps';

        return (
          '<div class="set-row ' + (s.done ? 'done' : '') + '" data-set-row="' + escapeHtml(ex.id) + '-' + idx + '">' +
          '<button type="button" class="set-check-btn ' + (s.done ? 'done' : '') + '" data-action="toggle-set" data-ex="' + escapeHtml(ex.id) + '" data-set="' + idx + '" aria-pressed="' + (s.done ? 'true' : 'false') + '">' +
          '<span>S' + (idx + 1) + (s.done ? ' ✓' : '') + '</span>' +
          '<span class="set-check-sub">' + (s.done ? 'Hecha' : 'Listo') + '</span>' +
          '</button>' +

          '<div class="stepper-box">' +
          '<span class="stepper-label">Peso (kg)</span>' +
          '<div class="stepper-ctrl">' +
          '<button type="button" class="step-btn" data-action="step-weight" data-ex="' + escapeHtml(ex.id) + '" data-set="' + idx + '" data-delta="-1" aria-label="Bajar peso">−</button>' +
          '<input type="text" inputmode="decimal" class="step-input" placeholder="0" value="' + escapeHtml(s.weight) + '" data-input="weight" data-ex="' + escapeHtml(ex.id) + '" data-set="' + idx + '" aria-label="Peso serie ' + (idx + 1) + '" />' +
          '<button type="button" class="step-btn" data-action="step-weight" data-ex="' + escapeHtml(ex.id) + '" data-set="' + idx + '" data-delta="1" aria-label="Subir peso">+</button>' +
          '</div>' +
          '</div>' +

          '<div class="stepper-box">' +
          '<span class="stepper-label">' + escapeHtml(ladderHint) + '</span>' +
          '<div class="stepper-ctrl">' +
          '<button type="button" class="step-btn" data-action="step-reps" data-ex="' + escapeHtml(ex.id) + '" data-set="' + idx + '" data-delta="-1" aria-label="Restar repetición">−</button>' +
          '<input type="text" inputmode="numeric" class="step-input" placeholder="0" value="' + escapeHtml(s.reps) + '" data-input="reps" data-ex="' + escapeHtml(ex.id) + '" data-set="' + idx + '" aria-label="Repeticiones serie ' + (idx + 1) + '" />' +
          '<button type="button" class="step-btn" data-action="step-reps" data-ex="' + escapeHtml(ex.id) + '" data-set="' + idx + '" data-delta="1" aria-label="Sumar repetición">+</button>' +
          '</div>' +
          '</div>' +
          '</div>'
        );
      })
      .join('');

    const rpeOptions = ['<option value="">Sin marcar</option>']
      .concat(
        [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(
          (n) => '<option value="' + n + '"' + (String(rec.rpe) === String(n) ? ' selected' : '') + '>' + n + '/10</option>'
        )
      )
      .join('');

    const painOptions = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
      .map(
        (n) =>
          '<option value="' + n + '"' + (Number(rec.pain) === n ? ' selected' : '') + '>' +
          (n === 0 ? '0 (Sin dolor)' : n + '/10') +
          '</option>'
      )
      .join('');

    const howToBtnHtml = guide
      ? '<button type="button" class="howto-btn ' + (isGuideOpen ? 'open' : '') + '" data-action="toggle-guide" data-ex="' + escapeHtml(ex.id) + '" aria-expanded="' + (isGuideOpen ? 'true' : 'false') + '">' +
        '<span class="howto-btn-left">' +
        '<span class="howto-play-dot" aria-hidden="true">' + (isGuideOpen ? '▾' : '▶') + '</span>' +
        '<span>' + (isGuideOpen ? 'Ocultar miniclip y tips' : '¿No conoces este ejercicio? Cómo se hace') + '</span>' +
        '</span>' +
        '<span class="howto-btn-right">' + (guide.clips.length > 1 ? guide.clips.length + ' clips' : 'Miniclip') + '</span>' +
        '</button>'
      : '';

    const guideDrawerHtml =
      guide && isGuideOpen
        ? '<div class="guide-drawer" id="guide-drawer-' + escapeHtml(ex.id) + '">' +
          buildGuideInnerHtml(ex, guide, gState.clipIdx, gState.playing, gState.speed, false) +
          '</div>'
        : '';

    return (
      '<article class="ex-card ' + meta.className + (allDone ? ' completed' : '') + (rec.suspended ? ' suspended' : '') + '" id="card-' + escapeHtml(ex.id) + '">' +
      '<div class="ex-top">' +
      '<div class="ex-head-left">' +
      '<div class="ex-badges">' +
      '<span class="badge">' + escapeHtml(meta.label) + '</span>' +
      '<span class="badge badge-target">' + effCount + ' × ' + escapeHtml(ex.target) + '</span>' +
      (rec.suspended ? '<span class="badge badge-suspended">Suspendido hoy</span>' : '') +
      (rec.adjustedSetCount !== null ? '<span class="badge">Ajustado desde ' + ex.sets + ' series</span>' : '') +
      '</div>' +
      '<h4 class="ex-title">' + escapeHtml(ex.name) + '</h4>' +
      '</div>' +
      '<div class="ex-actions">' +
      '<button type="button" class="icon-action-btn rest" data-action="start-rest" data-seconds="' + ex.rest + '" data-label="' + escapeHtml(ex.name) + '">⏱ ' + ex.rest + 's</button>' +
      '<button type="button" class="icon-action-btn" data-action="open-history" data-ex="' + escapeHtml(ex.id) + '">📈 ' + histList.length + '</button>' +
      '</div>' +
      '</div>' +

      howToBtnHtml +
      guideDrawerHtml +

      (ex.note ? '<div class="ex-note"><strong>Nota del plan:</strong> ' + escapeHtml(ex.note) + '</div>' : '') +
      (rec.notes ? '<div class="ex-note"><strong>Registro previo:</strong> ' + escapeHtml(rec.notes) + '</div>' : '') +

      '<div class="sets-list">' + setsHtml + '</div>' +

      '<div class="metrics-row">' +
      '<div class="metric-field">' +
      '<label for="rpe-' + escapeHtml(ex.id) + '">Esfuerzo (1–10)</label>' +
      '<select id="rpe-' + escapeHtml(ex.id) + '" data-select="rpe" data-ex="' + escapeHtml(ex.id) + '">' + rpeOptions + '</select>' +
      '</div>' +
      '<div class="metric-field pain">' +
      '<label for="pain-' + escapeHtml(ex.id) + '">Dolor (0 = nada)</label>' +
      '<select id="pain-' + escapeHtml(ex.id) + '" class="' + (Number(rec.pain) > 0 ? 'has-pain' : '') + '" data-select="pain" data-ex="' + escapeHtml(ex.id) + '">' + painOptions + '</select>' +
      '</div>' +
      '</div>' +

      '<div id="proposal-' + escapeHtml(ex.id) + '">' + renderProposalHtml(ex, proposal) + '</div>' +
      '</article>'
    );
  }

  function renderActiveDay() {
    const dateKey = STORAGE.getTodayKey();
    const stats = getDayStats(appState.activeDayId);
    const plan = stats.plan;
    const dm = plan.dayMeta;

    renderAlerts(plan, dateKey);

    document.getElementById('day-header-card').innerHTML =
      '<div class="day-card-top">' +
      '<div>' +
      '<div class="day-meta-row">' +
      '<span class="day-name">' + escapeHtml(dm.name) + '</span>' +
      '<span class="day-duration">⏱ ' + escapeHtml(dm.duration) + '</span>' +
      '</div>' +
      '<h2>' + escapeHtml(dm.title) + '</h2>' +
      '</div>' +
      '<div class="day-pct-box">' +
      '<div class="day-pct-num ' + (stats.pct === 100 && stats.totalSets > 0 ? 'done' : '') + '">' + stats.pct + '%</div>' +
      '<div class="day-pct-sub">' + stats.doneSets + '/' + stats.totalSets + ' series</div>' +
      '</div>' +
      '</div>' +
      '<p>' + escapeHtml(dm.focus) + '</p>' +
      '<div class="progress-track"><div class="progress-fill" style="width:' + stats.pct + '%"></div></div>';

    document.getElementById('btn-complete-day').textContent =
      stats.pct === 100 && stats.totalSets > 0 ? '↺ Desmarcar día' : '✓ Marcar día completo';

    const uniqueBlocks = [];
    plan.exercises.forEach((e) => {
      if (!uniqueBlocks.includes(e.block)) uniqueBlocks.push(e.block);
    });
    if (appState.activeBlockFilter !== 'ALL' && !uniqueBlocks.includes(appState.activeBlockFilter)) {
      appState.activeBlockFilter = 'ALL';
    }

    const filterButtons = [
      '<button type="button" class="filter-pill ' + (appState.activeBlockFilter === 'ALL' ? 'active' : '') + '" data-action="set-filter" data-block="ALL">Todos (' + plan.exercises.length + ')</button>'
    ];
    uniqueBlocks.forEach((blk) => {
      const meta = DATA.BLOCK_META[blk] || DATA.BLOCK_META.Fuerza;
      const count = plan.exercises.filter((e) => e.block === blk).length;
      filterButtons.push(
        '<button type="button" class="filter-pill ' + (appState.activeBlockFilter === blk ? 'active' : '') + '" data-action="set-filter" data-block="' + escapeHtml(blk) + '">' +
        escapeHtml(meta.label) + ' (' + count + ')</button>'
      );
    });
    document.getElementById('block-filters').innerHTML = filterButtons.join('');

    const filtered =
      appState.activeBlockFilter === 'ALL'
        ? plan.exercises
        : plan.exercises.filter((e) => e.block === appState.activeBlockFilter);

    const groups = [];
    filtered.forEach((ex) => {
      let g = groups.find((x) => x.title === ex.blockTitle);
      if (!g) {
        g = { title: ex.blockTitle, block: ex.block, items: [] };
        groups.push(g);
      }
      g.items.push(ex);
    });

    document.getElementById('exercises-container').innerHTML = groups
      .map(
        (g) =>
          '<section>' +
          '<h3 class="group-heading"><span class="group-dot"></span>' + escapeHtml(g.title) + '</h3>' +
          '<div class="group-items">' +
          g.items.map((ex) => renderExerciseCard(ex, dateKey)).join('') +
          '</div>' +
          '</section>'
      )
      .join('');

    mountAllVisibleGuideCanvases();
  }

  function renderAll() {
    renderGlobalProgress();
    renderDayTabs();
    renderPanelControls();
    renderActiveDay();
  }

  function refreshExerciseProposalAndTotals(ex) {
    const dateKey = STORAGE.getTodayKey();
    const rec = STORAGE.ensureExerciseSession(appState, ex);
    const histList = appState.exerciseHistory[ex.id] || [];
    const proposal = RULES.evaluateExerciseProposal(ex, rec, histList, appState, dateKey);
    const propEl = document.getElementById('proposal-' + ex.id);
    if (propEl) propEl.innerHTML = renderProposalHtml(ex, proposal);
  }

  function renderTimerDock(snap) {
    const display = document.getElementById('timer-display');
    const label = document.getElementById('timer-label');
    const badge = document.getElementById('timer-mode-badge');
    const playBtn = document.getElementById('btn-timer-toggle');
    const minusBtn = document.getElementById('btn-minus-15');
    const plusBtn = document.getElementById('btn-plus-15');
    const presetsRow = document.getElementById('presets-row');
    const modeDown = document.getElementById('mode-countdown-btn');
    const modeUp = document.getElementById('mode-stopwatch-btn');
    const progFill = document.getElementById('timer-progress-fill');

    if (display) {
      display.textContent =
        snap.mode === 'countdown'
          ? TIMER.formatMs(snap.currentMs)
          : TIMER.formatStopwatchMs(snap.currentMs);
    }
    if (label) label.textContent = snap.label || 'Listo';

    if (progFill) {
      if (snap.mode === 'countdown' && snap.durationMs > 0) {
        const pct = Math.max(0, Math.min(100, (1 - snap.currentMs / snap.durationMs) * 100));
        progFill.style.width = (snap.running || snap.currentMs < snap.durationMs ? pct : 0) + '%';
      } else {
        progFill.style.width = '0%';
      }
    }

    if (playBtn) {
      playBtn.textContent = snap.running ? '⏸ Pausar' : '▶ Iniciar';
      playBtn.classList.toggle('running', Boolean(snap.running));
    }

    if (snap.mode === 'countdown') {
      badge.textContent = 'DESCANSO';
      badge.classList.remove('stopwatch');
      modeDown.classList.add('active');
      modeUp.classList.remove('active');
      minusBtn.classList.remove('hidden');
      plusBtn.classList.remove('hidden');
      presetsRow.classList.remove('hidden');
    } else {
      badge.textContent = 'CRONÓMETRO';
      badge.classList.add('stopwatch');
      modeUp.classList.add('active');
      modeDown.classList.remove('active');
      minusBtn.classList.add('hidden');
      plusBtn.classList.add('hidden');
      presetsRow.classList.add('hidden');
    }
  }

  function clearAlarmVisual() {
    const dock = document.getElementById('timer-dock');
    if (dock) dock.classList.remove('alarm-active');
    clearTimeout(alarmClearTimeout);
  }

  // MODALES
  function closeAllModals() {
    if (guideModalPlayer) {
      guideModalPlayer.destroy();
      guideModalPlayer = null;
    }
    document.querySelectorAll('.modal-backdrop').forEach((m) => m.classList.add('hidden'));
    currentModal = null;
    archiveConfirmStep = false;
    const archBtn = document.getElementById('btn-archive-week');
    if (archBtn) {
      archBtn.textContent = 'Guardar semana y reiniciar checks';
      archBtn.classList.remove('confirm');
    }
  }

  function openModal(modalName) {
    closeAllModals();
    currentModal = modalName;
    if (modalName === 'daily') {
      populateDailyModal();
      document.getElementById('modal-daily').classList.remove('hidden');
    } else if (modalName === 'backup') {
      populateBackupModal();
      document.getElementById('modal-backup').classList.remove('hidden');
    } else if (modalName === 'settings') {
      populateSettingsModal();
      document.getElementById('modal-settings').classList.remove('hidden');
    } else if (modalName === 'sources') {
      populateSourcesModal();
      document.getElementById('modal-sources').classList.remove('hidden');
    } else if (modalName === 'history') {
      populateHistoryModal();
      document.getElementById('modal-history').classList.remove('hidden');
    } else if (modalName === 'guide') {
      populateGuideModal(true, 1);
      document.getElementById('modal-guide').classList.remove('hidden');
    }
  }

  function populateGuideModal(playing, speed) {
    const ex = DATA.findExerciseById(guideModalExerciseId);
    const guide = GUIDES.getGuide(guideModalExerciseId);
    if (!ex || !guide) return;

    const plan = RULES.buildActiveDayPlan(appState.activeDayId, appState, STORAGE.getTodayKey());
    const idxInDay = plan.exercises.findIndex((item) => item.id === ex.id);

    document.getElementById('guide-modal-title').textContent = ex.name;
    document.getElementById('guide-modal-subtitle').textContent =
      ex.sets + ' × ' + ex.target + ' • Descanso ' + ex.rest + 's' + (idxInDay >= 0 ? ' • Ejercicio ' + (idxInDay + 1) + '/' + plan.exercises.length : '');

    const bodyEl = document.getElementById('guide-modal-body');
    bodyEl.innerHTML = buildGuideInnerHtml(ex, guide, guideModalClipIndex, playing, speed, true);

    const prevBtn = document.getElementById('btn-guide-prev');
    const nextBtn = document.getElementById('btn-guide-next');
    prevBtn.disabled = idxInDay <= 0;
    nextBtn.disabled = idxInDay < 0 || idxInDay >= plan.exercises.length - 1;

    const canvas = document.getElementById('guide-modal-canvas');
    const clip = guide.clips[guideModalClipIndex] || guide.clips[0];
    if (canvas && clip) {
      if (guideModalPlayer) guideModalPlayer.destroy();
      guideModalPlayer = CLIPS.createPlayer(canvas, clip.anim, { playing: playing, speed: speed });
    }
  }

  function populateHistoryModal() {
    const ex = DATA.findExerciseById(historyModalExerciseId);
    if (!ex) return;
    document.getElementById('history-modal-title').textContent = ex.name;
    document.getElementById('history-modal-subtitle').textContent =
      'Objetivo: ' + ex.sets + ' × ' + ex.target + ' • Historial local';

    document.querySelectorAll('#chart-metric-tabs .seg-btn').forEach((b) => {
      b.classList.toggle('active', b.getAttribute('data-value') === historyChartMetric);
    });

    const hist = appState.exerciseHistory[ex.id] || [];
    CHARTS.renderProgressChart(
      document.getElementById('history-chart-container'),
      hist,
      historyChartMetric
    );

    const listEl = document.getElementById('history-entries-list');
    if (hist.length === 0) {
      listEl.innerHTML =
        '<div class="history-row"><div class="history-row-meta">Sin sesiones registradas todavía. Marca series, esfuerzo o dolor en este ejercicio para empezar su historial.</div></div>';
      return;
    }

    listEl.innerHTML = hist
      .slice()
      .reverse()
      .map((entry) => {
        const setsDesc = (entry.sets || [])
          .map((s, i) => {
            const w = s.weight !== '' ? s.weight + 'kg' : 's/kg';
            const r = s.reps !== '' ? s.reps + 'r' : '-';
            return 'S' + (i + 1) + ': ' + w + ' × ' + r + (s.done ? ' ✓' : '');
          })
          .join(' • ');
        const rpeTxt = entry.rpe !== '' && entry.rpe !== undefined ? 'Esfuerzo: ' + entry.rpe + '/10' : 'Esfuerzo: —';
        const painVal = Number(entry.pain) || 0;
        const painTxt =
          painVal > 0
            ? '<span class="pain-pill">Dolor: ' + painVal + '/10</span>'
            : 'Dolor: 0/10';
        return (
          '<div class="history-row">' +
          '<div class="history-row-head">' +
          '<span>' + escapeHtml(entry.date) + '</span>' +
          '<span>' + painTxt + '</span>' +
          '</div>' +
          '<div class="history-row-sets">' + escapeHtml(setsDesc) + '</div>' +
          '<div class="history-row-meta">' + escapeHtml(rpeTxt) + (entry.suspended ? ' • Suspendido' : '') + (entry.notes ? ' • ' + escapeHtml(entry.notes) : '') + '</div>' +
          '</div>'
        );
      })
      .join('');
  }

  function buildDailySummaryText() {
    const todayKey = STORAGE.getTodayKey();
    const checkin = STORAGE.getDailyCheckin(appState, todayKey);
    const stats = getDayStats(appState.activeDayId);
    const gStats = getGlobalStats();
    const dm = stats.plan.dayMeta;

    const lines = [
      'REPORTE GYMTRACKER TÁCTICO (' + todayKey + ')',
      '• Día: ' + dm.name + ' - ' + dm.title,
      '• Modo: ' + appState.tacticalMode + ' | Estado: ' + appState.physicalCondition + ' | Kine: ' + (appState.showKine ? 'ON' : 'OFF') + ' | Pista: ' + (appState.showTrack ? 'ON' : 'OFF'),
      '• Cumplimiento sesión: ' + stats.pct + '% (' + stats.doneSets + '/' + stats.totalSets + ' series) | Semana global: ' + gStats.pct + '%',
      '',
      'CONTROL DIARIO:',
      '• Proteína 120–140g: ' + (checkin.protein ? 'OK' : 'Sin marcar'),
      '• Medicamento: ' + (checkin.medication ? 'OK' : 'Sin marcar'),
      '• Sueño: ' + (checkin.sleep !== '' ? checkin.sleep + ' h' : 'Sin registrar'),
      '• Antebrazo izquierdo: ' + (checkin.forearm || 'Sin registrar'),
      '• Movilidad cadera: ' + (checkin.hip || 'Sin registrar')
    ];

    if (checkin.notes.trim()) lines.push('• Notas: ' + checkin.notes.trim());
    lines.push('', 'EJERCICIOS:');
    stats.plan.exercises.forEach((ex) => {
      const rec = STORAGE.ensureExerciseSession(appState, ex);
      const eff = STORAGE.getEffectiveSetCount(ex, rec);
      const setsStr = rec.sets
        .slice(0, eff)
        .map((s, i) => 'S' + (i + 1) + ':' + (s.weight || '-') + 'kg×' + (s.reps || '-') + (s.done ? '✓' : ''))
        .join(' ');
      lines.push(
        '• ' + ex.name + ' | ' + setsStr + ' | RPE:' + (rec.rpe || '-') + ' | Dolor:' + (Number(rec.pain) || 0) + '/10' + (rec.suspended ? ' [SUSPENDIDO]' : '')
      );
    });
    return lines.join('\n');
  }

  function populateDailyModal() {
    const todayKey = STORAGE.getTodayKey();
    const checkin = STORAGE.getDailyCheckin(appState, todayKey);
    document.getElementById('daily-modal-date').textContent = 'Fecha local: ' + todayKey;
    document.getElementById('daily-protein').checked = Boolean(checkin.protein);
    document.getElementById('daily-medication').checked = Boolean(checkin.medication);
    document.getElementById('daily-sleep').value = checkin.sleep === null || checkin.sleep === undefined ? '' : String(checkin.sleep);
    document.getElementById('daily-forearm').value = checkin.forearm || '';
    document.getElementById('daily-hip').value = checkin.hip || '';
    document.getElementById('daily-notes').value = checkin.notes || '';
    document.getElementById('daily-summary-output').value = buildDailySummaryText();

    const archList = document.getElementById('weekly-archive-list');
    if (!appState.weeklyArchive || appState.weeklyArchive.length === 0) {
      archList.innerHTML = '<p class="helper-text">Aún no hay semanas archivadas.</p>';
    } else {
      archList.innerHTML = appState.weeklyArchive
        .map(
          (h) =>
            '<div class="history-row"><div class="history-row-head"><span>' +
            escapeHtml(h.date) +
            '</span><span>' +
            escapeHtml(h.pct) +
            '% (' +
            escapeHtml(h.doneSets) +
            '/' +
            escapeHtml(h.totalSets) +
            ')</span></div>' +
            (h.forearm || h.hip
              ? '<div class="history-row-meta">' + escapeHtml([h.forearm, h.hip].filter(Boolean).join(' • ')) + '</div>'
              : '') +
            '</div>'
        )
        .join('');
    }
  }

  function saveDailyInputs() {
    const todayKey = STORAGE.getTodayKey();
    const checkin = STORAGE.getDailyCheckin(appState, todayKey);
    checkin.protein = document.getElementById('daily-protein').checked;
    checkin.medication = document.getElementById('daily-medication').checked;
    checkin.sleep = document.getElementById('daily-sleep').value.trim();
    checkin.forearm = document.getElementById('daily-forearm').value;
    checkin.hip = document.getElementById('daily-hip').value;
    checkin.notes = document.getElementById('daily-notes').value;
    STORAGE.saveState(appState);
    document.getElementById('daily-summary-output').value = buildDailySummaryText();
  }

  function populateBackupModal() {
    const c = STORAGE.countStats(appState);
    document.getElementById('backup-stats-box').innerHTML =
      '<strong>Datos guardados en este dispositivo:</strong><br>' +
      '• Ejercicios con historial: <strong>' + c.exercisesWithHistory + '</strong> (' + c.historyEntries + ' registros por fecha)<br>' +
      '• Días con control diario: <strong>' + c.dailyCheckins + '</strong><br>' +
      '• Semanas archivadas: <strong>' + c.weeklyArchive + '</strong>';

    const m = appState.legacyMigration || {};
    const statusEl = document.getElementById('legacy-migration-status');
    if (m.status === 'migrated') {
      statusEl.textContent =
        'Migración automática completada: ' +
        m.exerciseCount +
        ' ejercicios y ' +
        m.historyCount +
        ' semanas importadas del HTML anterior (proteína, medicamento y sueño diarios quedaron vacíos).';
    } else if (m.status === 'manual') {
      statusEl.textContent = 'Migración manual completada desde JSON del HTML anterior.';
    } else {
      statusEl.textContent = 'No se detectaron datos del HTML anterior en este origen del navegador.';
    }
  }

  function populateSettingsModal() {
    const t = RULES.getThresholds(appState);
    document.getElementById('setting-deload-active').checked = Boolean(appState.deloadWeekActive);
    document.getElementById('th-max-rpe').value = t.maxRpeToIncrease;
    document.getElementById('th-min-inc').value = t.minWeightIncrementKg;
    document.getElementById('th-inc-min').value = t.increasePctMin;
    document.getElementById('th-inc-max').value = t.increasePctMax;
    document.getElementById('th-dec-min').value = t.decreasePctMin;
    document.getElementById('th-dec-max').value = t.decreasePctMax;
    document.getElementById('th-below-sessions').value = t.sessionsBelowRangeToDecrease;
    document.getElementById('th-fatigue-sets').value = t.fatigueSetsReduction;
    document.getElementById('th-pain-threshold').value = t.painSuspendThreshold;
    document.getElementById('th-deload-weeks').value = t.weeksForDeload;
  }

  function populateSourcesModal() {
    const sourcesHtml = DATA.SCIENTIFIC_SOURCES.map((s) => {
      const linkHtml = s.url
        ? ' — <a class="source-link" href="' + escapeHtml(s.url) + '" target="_blank" rel="noopener noreferrer">' + escapeHtml(s.linkLabel) + '</a>'
        : '';
      return (
        '<div class="source-section">' +
        '<h3>📘 Fuente científica: ' + escapeHtml(s.title) + '</h3>' +
        '<ul>' +
        s.points.map((pt) => '<li>' + escapeHtml(pt) + '</li>').join('') +
        '</ul>' +
        (linkHtml ? '<p class="helper-text" style="margin-top:6px;">Referencia:' + linkHtml + '</p>' : '') +
        '</div>'
      );
    }).join('');

    const prefHtml =
      '<div class="source-section">' +
      '<h3>⚙️ Reglas de autoajuste (preferencia personal editable, no verdad científica)</h3>' +
      '<ul>' +
      '<li>Subir 2–5 % (o carga mínima disponible) al completar todas las series en el máximo, esfuerzo 8 o menos y sin dolor.</li>' +
      '<li>Mantener peso y buscar una repetición más al completar dentro del rango.</li>' +
      '<li>Bajar 5–10 % tras dos sesiones seguidas bajo el rango.</li>' +
      '<li>En fatiga: quitar una serie por ejercicio y no subir cargas.</li>' +
      '<li>Dolor de 4 o más, o un golpe: suspender el ejercicio, ofrecer alternativa sin esa zona y sugerir evaluación profesional.</li>' +
      '<li>Varias semanas de fatiga o rendimiento a la baja: proponer una semana suave.</li>' +
      '</ul>' +
      '</div>';

    const safetyHtml =
      '<div class="source-section">' +
      '<h3>🛡️ Reglas de seguridad y guías de técnica</h3>' +
      '<ul>' +
      '<li>En modo Marcha o Desfile no se agrega Pista, intervalos ni pierna pesada, aunque el módulo esté activado.</li>' +
      '<li>No apilar dos sesiones intensas en el mismo día sin avisar y pedir confirmación.</li>' +
      '<li>El dolor manda sobre cualquier progresión.</li>' +
      '<li>La app no diagnostica ni cambia indicaciones médicas o de medicamentos.</li>' +
      '<li>Los miniclips animados son ilustraciones vectoriales locales generadas en tu dispositivo para funcionar sin internet; no sustituyen evaluación presencial de un kinesiólogo o entrenador.</li>' +
      '</ul>' +
      '</div>';

    document.getElementById('sources-modal-content').innerHTML = sourcesHtml + prefHtml + safetyHtml;
  }

  function exportBackupFile() {
    const json = STORAGE.exportBackupJson(appState);
    const filename = 'gymtracker-respaldo-' + STORAGE.getTodayKey() + '.json';
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast('Copia exportada: ' + filename, '💾');
  }

  function rerenderInlineGuide(exId) {
    const drawer = document.getElementById('guide-drawer-' + exId);
    const ex = DATA.findExerciseById(exId);
    const guide = GUIDES.getGuide(exId);
    const gState = openGuides[exId];
    if (!drawer || !ex || !guide || !gState) return;
    drawer.innerHTML = buildGuideInnerHtml(ex, guide, gState.clipIdx, gState.playing, gState.speed, false);
    mountInlineGuideCanvas(exId);
  }

  // MANEJADOR DE CLICS DELEGADO
  function handleActionClick(e) {
    const target = e.target.closest('[data-action]');
    if (!target) {
      if (e.target.classList.contains('modal-backdrop')) {
        closeAllModals();
      }
      return;
    }

    const action = target.getAttribute('data-action');
    TIMER.ensureAudioUnlocked();

    if (action === 'dismiss-quickstart') {
      document.getElementById('quickstart-bar').classList.add('hidden');
      saveUiPrefs({ quickstartDismissed: true });
    } else if (action === 'toggle-panel') {
      panelExpanded = !panelExpanded;
      saveUiPrefs({ panelExpanded: panelExpanded });
      renderPanelControls();
    } else if (action === 'select-day') {
      appState.activeDayId = target.getAttribute('data-day');
      appState.activeBlockFilter = 'ALL';
      STORAGE.saveState(appState);
      renderAll();
    } else if (action === 'set-mode') {
      appState.tacticalMode = target.getAttribute('data-value');
      appState.activeBlockFilter = 'ALL';
      STORAGE.saveState(appState);
      renderAll();
      if (appState.tacticalMode !== 'normal' && appState.showTrack) {
        showToast('Pista bloqueada en modo ' + appState.tacticalMode, '🛡️');
      }
    } else if (action === 'set-condition') {
      const prev = appState.physicalCondition;
      const next = target.getAttribute('data-value');
      appState.physicalCondition = next;
      if (prev === 'fatiga' && next === 'optimo') {
        Object.keys(appState.sessionExercises).forEach((exId) => {
          const rec = appState.sessionExercises[exId];
          if (rec && rec.adjustedSetCount !== null) rec.adjustedSetCount = null;
        });
      }
      STORAGE.saveState(appState);
      renderAll();
    } else if (action === 'toggle-kine') {
      appState.showKine = !appState.showKine;
      STORAGE.saveState(appState);
      renderAll();
      showToast(appState.showKine ? 'Módulo Kine activado' : 'Módulo Kine desactivado', '🩺');
    } else if (action === 'toggle-track') {
      appState.showTrack = !appState.showTrack;
      STORAGE.saveState(appState);
      renderAll();
      if (appState.showTrack && (appState.tacticalMode === 'marcha' || appState.tacticalMode === 'desfile')) {
        showToast('Bloqueado: no se agrega Pista en Marcha/Desfile', '🛡️');
      }
    } else if (action === 'confirm-double-session') {
      const key = target.getAttribute('data-key');
      if (key) {
        appState.confirmedDoubleSessionDates[key] = true;
        STORAGE.saveState(appState);
        renderAll();
        showToast('Doble sesión confirmada para hoy', '⚠️');
      }
    } else if (action === 'set-filter') {
      appState.activeBlockFilter = target.getAttribute('data-block');
      renderActiveDay();
    } else if (action === 'toggle-guide') {
      const exId = target.getAttribute('data-ex');
      if (openGuides[exId]) {
        const oldCanvas = document.getElementById('clip-canvas-' + exId);
        if (oldCanvas) CLIPS.destroyPlayer(oldCanvas);
        delete openGuides[exId];
      } else {
        openGuides[exId] = { clipIdx: 0, playing: true, speed: 1 };
      }
      renderActiveDay();
    } else if (action === 'open-guide-modal') {
      const exId = target.getAttribute('data-ex');
      guideModalExerciseId = exId;
      guideModalClipIndex = openGuides[exId] ? openGuides[exId].clipIdx : 0;
      openModal('guide');
    } else if (action === 'guide-select-clip') {
      const scope = target.getAttribute('data-scope');
      const exId = target.getAttribute('data-ex');
      const idx = Number(target.getAttribute('data-idx')) || 0;
      if (scope === 'modal') {
        guideModalClipIndex = idx;
        const curr = guideModalPlayer ? guideModalPlayer.getState() : { playing: true, speed: 1 };
        populateGuideModal(curr.playing, curr.speed);
      } else if (openGuides[exId]) {
        openGuides[exId].clipIdx = idx;
        rerenderInlineGuide(exId);
      }
    } else if (action === 'guide-toggle-play') {
      const scope = target.getAttribute('data-scope');
      const exId = target.getAttribute('data-ex');
      if (scope === 'modal' && guideModalPlayer) {
        const st = guideModalPlayer.getState();
        populateGuideModal(!st.playing, st.speed);
      } else if (openGuides[exId]) {
        openGuides[exId].playing = !openGuides[exId].playing;
        rerenderInlineGuide(exId);
      }
    } else if (action === 'guide-toggle-speed') {
      const scope = target.getAttribute('data-scope');
      const exId = target.getAttribute('data-ex');
      if (scope === 'modal' && guideModalPlayer) {
        const st = guideModalPlayer.getState();
        populateGuideModal(st.playing, st.speed < 1 ? 1 : 0.5);
      } else if (openGuides[exId]) {
        openGuides[exId].speed = openGuides[exId].speed < 1 ? 1 : 0.5;
        rerenderInlineGuide(exId);
      }
    } else if (action === 'guide-restart') {
      const scope = target.getAttribute('data-scope');
      const exId = target.getAttribute('data-ex');
      if (scope === 'modal' && guideModalPlayer) {
        guideModalPlayer.restart();
      } else if (openGuides[exId]) {
        rerenderInlineGuide(exId);
      }
    } else if (action === 'guide-nav') {
      const dir = Number(target.getAttribute('data-dir')) || 1;
      const plan = RULES.buildActiveDayPlan(appState.activeDayId, appState, STORAGE.getTodayKey());
      const idx = plan.exercises.findIndex((item) => item.id === guideModalExerciseId);
      const nextIdx = idx + dir;
      if (idx >= 0 && nextIdx >= 0 && nextIdx < plan.exercises.length) {
        guideModalExerciseId = plan.exercises[nextIdx].id;
        guideModalClipIndex = 0;
        populateGuideModal(true, 1);
      }
    } else if (action === 'toggle-day-complete') {
      const stats = getDayStats(appState.activeDayId);
      const targetVal = stats.pct < 100;
      const todayKey = STORAGE.getTodayKey();
      stats.plan.exercises.forEach((ex) => {
        const rec = STORAGE.ensureExerciseSession(appState, ex);
        const eff = STORAGE.getEffectiveSetCount(ex, rec);
        for (let i = 0; i < eff; i++) rec.sets[i].done = targetVal;
        STORAGE.syncExerciseToHistory(appState, ex, todayKey);
      });
      STORAGE.saveState(appState);
      renderAll();
      showToast(targetVal ? 'Día marcado al 100%' : 'Series del día desmarcadas');
    } else if (action === 'toggle-set') {
      const exId = target.getAttribute('data-ex');
      const idx = Number(target.getAttribute('data-set'));
      const ex = DATA.findExerciseById(exId);
      if (!ex) return;
      const rec = STORAGE.ensureExerciseSession(appState, ex);
      const nextVal = !rec.sets[idx].done;
      rec.sets[idx].done = nextVal;
      STORAGE.syncExerciseToHistory(appState, ex, STORAGE.getTodayKey());
      STORAGE.saveState(appState);
      renderAll();
      if (nextVal && appState.autoRest) {
        TIMER.startCountdown(ex.rest, 'Descanso • ' + ex.name, {
          notificationsEnabled: appState.notificationsEnabled
        });
      }
    } else if (action === 'step-weight' || action === 'step-reps') {
      const exId = target.getAttribute('data-ex');
      const idx = Number(target.getAttribute('data-set'));
      const dir = Number(target.getAttribute('data-delta'));
      const ex = DATA.findExerciseById(exId);
      if (!ex) return;
      const rec = STORAGE.ensureExerciseSession(appState, ex);
      const t = RULES.getThresholds(appState);
      if (action === 'step-weight') {
        const step = Number(t.minWeightIncrementKg) > 0 ? Number(t.minWeightIncrementKg) : 2.5;
        const curr = Number(String(rec.sets[idx].weight || '0').replace(',', '.')) || 0;
        const next = Math.max(0, Math.round((curr + dir * step) * 100) / 100);
        rec.sets[idx].weight = String(next);
      } else {
        const curr = Number(String(rec.sets[idx].reps || '0').replace(',', '.')) || 0;
        const next = Math.max(0, Math.round(curr + dir));
        rec.sets[idx].reps = String(next);
      }
      STORAGE.syncExerciseToHistory(appState, ex, STORAGE.getTodayKey());
      STORAGE.saveState(appState);
      renderAll();
    } else if (action === 'decide-session-proposal') {
      const propId = target.getAttribute('data-id');
      const decision = target.getAttribute('data-decision');
      const dateKey = STORAGE.getTodayKey();
      const plan = RULES.buildActiveDayPlan(appState.activeDayId, appState, dateKey);
      const props = RULES.evaluateSessionProposals(appState, plan, dateKey);
      const match = props.find((p) => p.id === propId);
      if (match) {
        RULES.applyProposalDecision(appState, match, decision, null);
        STORAGE.saveState(appState);
        renderAll();
        showToast(decision === 'accepted' ? 'Propuesta aceptada' : 'Propuesta rechazada');
      }
    } else if (action === 'decide-ex-proposal') {
      const exId = target.getAttribute('data-ex');
      const propId = target.getAttribute('data-id');
      const decision = target.getAttribute('data-decision');
      const ex = DATA.findExerciseById(exId);
      if (!ex) return;
      const dateKey = STORAGE.getTodayKey();
      const rec = STORAGE.ensureExerciseSession(appState, ex);
      const proposal = RULES.evaluateExerciseProposal(ex, rec, appState.exerciseHistory[ex.id] || [], appState, dateKey);
      if (proposal && proposal.id === propId) {
        RULES.applyProposalDecision(appState, proposal, decision, ex);
        STORAGE.syncExerciseToHistory(appState, ex, dateKey);
        STORAGE.saveState(appState);
        renderAll();
        showToast(decision === 'accepted' ? 'Ajuste aplicado' : 'Ajuste rechazado');
      }
    } else if (action === 'start-rest') {
      clearAlarmVisual();
      const secs = Number(target.getAttribute('data-seconds')) || 60;
      const label = target.getAttribute('data-label') || 'Descanso';
      TIMER.startCountdown(secs, label, { notificationsEnabled: appState.notificationsEnabled });
    } else if (action === 'open-history') {
      historyModalExerciseId = target.getAttribute('data-ex');
      historyChartMetric = 'maxWeight';
      openModal('history');
    } else if (action === 'chart-metric') {
      historyChartMetric = target.getAttribute('data-value');
      populateHistoryModal();
    } else if (action === 'open-modal') {
      openModal(target.getAttribute('data-modal'));
    } else if (action === 'close-modal') {
      closeAllModals();
    } else if (action === 'timer-expand') {
      timerExpanded = !timerExpanded;
      document.getElementById('timer-expanded-panel').classList.toggle('hidden', !timerExpanded);
      document.getElementById('timer-chevron').classList.toggle('rotated', timerExpanded);
    } else if (action === 'timer-mode') {
      clearAlarmVisual();
      TIMER.setMode(target.getAttribute('data-value'), { notificationsEnabled: appState.notificationsEnabled });
    } else if (action === 'timer-preset') {
      clearAlarmVisual();
      TIMER.startCountdown(
        Number(target.getAttribute('data-seconds')) || 60,
        target.getAttribute('data-label') || 'Descanso',
        { notificationsEnabled: appState.notificationsEnabled }
      );
    } else if (action === 'timer-adjust') {
      clearAlarmVisual();
      TIMER.adjustSeconds(Number(target.getAttribute('data-delta')) || 15);
    } else if (action === 'timer-toggle') {
      clearAlarmVisual();
      TIMER.toggleRun({ notificationsEnabled: appState.notificationsEnabled });
    } else if (action === 'timer-reset') {
      clearAlarmVisual();
      TIMER.reset();
    } else if (action === 'toggle-wakelock') {
      appState.wakeLockEnabled = !appState.wakeLockEnabled;
      STORAGE.saveState(appState);
      TIMER.setWakeLockEnabled(appState.wakeLockEnabled);
      showToast(appState.wakeLockEnabled ? 'Pantalla activa solicitada' : 'Bloqueo normal de pantalla');
    } else if (action === 'copy-summary') {
      const ta = document.getElementById('daily-summary-output');
      ta.focus();
      ta.select();
      let ok = false;
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(ta.value).catch(() => {});
          ok = true;
        } else {
          ok = document.execCommand('copy');
        }
      } catch (err) {
        ok = false;
      }
      showToast(ok ? 'Resumen copiado' : 'Texto seleccionado para copiar', '📋');
    } else if (action === 'archive-week') {
      const btn = document.getElementById('btn-archive-week');
      if (!archiveConfirmStep) {
        archiveConfirmStep = true;
        btn.textContent = 'Toca de nuevo para confirmar reinicio';
        btn.classList.add('confirm');
        return;
      }
      const g = getGlobalStats();
      STORAGE.archiveWeekAndResetSets(appState, g, STORAGE.getTodayKey());
      archiveConfirmStep = false;
      btn.textContent = 'Guardar semana y reiniciar checks';
      btn.classList.remove('confirm');
      renderAll();
      populateDailyModal();
      showToast('Semana archivada (pesos e historial conservados)', '🔄');
    } else if (action === 'export-backup') {
      exportBackupFile();
    } else if (action === 'import-legacy-text') {
      const raw = document.getElementById('legacy-json-input').value.trim();
      if (!raw) {
        showToast('Pega primero el contenido JSON', '⚠️');
        return;
      }
      const res = STORAGE.importBackupJson(raw);
      if (res.ok && res.state) {
        appState = res.state;
        renderAll();
        populateBackupModal();
        showToast(res.message, '✅');
      } else {
        showToast(res.message || 'No se pudo importar', '⚠️');
      }
    } else if (action === 'save-settings') {
      appState.deloadWeekActive = document.getElementById('setting-deload-active').checked;
      appState.thresholds = {
        maxRpeToIncrease: Math.max(1, Math.min(10, Number(document.getElementById('th-max-rpe').value) || 8)),
        minWeightIncrementKg: Math.max(0.25, Number(document.getElementById('th-min-inc').value) || 2.5),
        increasePctMin: Math.max(0.5, Number(document.getElementById('th-inc-min').value) || 2),
        increasePctMax: Math.max(1, Number(document.getElementById('th-inc-max').value) || 5),
        decreasePctMin: Math.max(1, Number(document.getElementById('th-dec-min').value) || 5),
        decreasePctMax: Math.max(1, Number(document.getElementById('th-dec-max').value) || 10),
        sessionsBelowRangeToDecrease: Math.max(2, Number(document.getElementById('th-below-sessions').value) || 2),
        fatigueSetsReduction: Math.max(1, Number(document.getElementById('th-fatigue-sets').value) || 1),
        painSuspendThreshold: Math.max(1, Math.min(10, Number(document.getElementById('th-pain-threshold').value) || 4)),
        weeksForDeload: Math.max(2, Number(document.getElementById('th-deload-weeks').value) || 2)
      };
      STORAGE.saveState(appState);
      renderAll();
      closeAllModals();
      showToast('Umbrales guardados', '⚙️');
    } else if (action === 'reset-settings') {
      appState.thresholds = Object.assign({}, STORAGE.DEFAULT_THRESHOLDS);
      appState.deloadWeekActive = false;
      STORAGE.saveState(appState);
      populateSettingsModal();
      renderAll();
      showToast('Valores restaurados', '↺');
    }
  }

  function handleInputChange(e) {
    const el = e.target;
    const inputKind = el.getAttribute('data-input');
    if (inputKind === 'weight' || inputKind === 'reps') {
      const exId = el.getAttribute('data-ex');
      const idx = Number(el.getAttribute('data-set'));
      const ex = DATA.findExerciseById(exId);
      if (!ex) return;
      const rec = STORAGE.ensureExerciseSession(appState, ex);
      rec.sets[idx][inputKind] = el.value.replace(',', '.');
      STORAGE.syncExerciseToHistory(appState, ex, STORAGE.getTodayKey());
      STORAGE.saveState(appState);
      refreshExerciseProposalAndTotals(ex);
      return;
    }
    if (el.id === 'daily-sleep' || el.id === 'daily-notes') saveDailyInputs();
  }

  function handleSelectChange(e) {
    const el = e.target;
    const selKind = el.getAttribute('data-select');
    if (selKind === 'rpe' || selKind === 'pain') {
      const exId = el.getAttribute('data-ex');
      const ex = DATA.findExerciseById(exId);
      if (!ex) return;
      const rec = STORAGE.ensureExerciseSession(appState, ex);
      if (selKind === 'rpe') {
        rec.rpe = el.value === '' ? '' : Number(el.value);
      } else {
        rec.pain = Number(el.value) || 0;
        el.classList.toggle('has-pain', rec.pain > 0);
      }
      STORAGE.syncExerciseToHistory(appState, ex, STORAGE.getTodayKey());
      STORAGE.saveState(appState);
      refreshExerciseProposalAndTotals(ex);
      return;
    }
    if (el.id === 'daily-protein' || el.id === 'daily-medication' || el.id === 'daily-forearm' || el.id === 'daily-hip') {
      saveDailyInputs();
      return;
    }
    if (el.id === 'auto-rest-toggle') {
      appState.autoRest = el.checked;
      STORAGE.saveState(appState);
      showToast(el.checked ? 'Auto-descanso activado' : 'Auto-descanso desactivado', '⏱');
      return;
    }
    if (el.id === 'wakelock-toggle') {
      appState.wakeLockEnabled = el.checked;
      STORAGE.saveState(appState);
      TIMER.setWakeLockEnabled(el.checked);
      return;
    }
    if (el.id === 'notif-toggle') {
      if (el.checked) {
        TIMER.requestNotificationPermission().then((perm) => {
          if (perm === 'granted') {
            appState.notificationsEnabled = true;
            showToast('Notificaciones activadas (reloj)', '🔔');
          } else {
            appState.notificationsEnabled = false;
            el.checked = false;
            showToast(
              perm === 'unsupported'
                ? 'Este navegador no admite notificaciones locales'
                : 'Permiso de notificación denegado',
              '⚠️'
            );
          }
          STORAGE.saveState(appState);
        });
      } else {
        appState.notificationsEnabled = false;
        STORAGE.saveState(appState);
      }
      return;
    }
    if (el.id === 'backup-file-input') {
      const file = el.files && el.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        const res = STORAGE.importBackupJson(String(reader.result || ''));
        if (res.ok && res.state) {
          appState = res.state;
          renderAll();
          populateBackupModal();
          showToast(res.message, '✅');
        } else {
          showToast(res.message || 'Archivo no válido', '⚠️');
        }
        el.value = '';
      };
      reader.readAsText(file);
    }
  }

  function init() {
    appState = STORAGE.loadState();
    const uiPrefs = loadUiPrefs();
    panelExpanded = uiPrefs.panelExpanded;
    if (uiPrefs.quickstartDismissed) {
      document.getElementById('quickstart-bar').classList.add('hidden');
    }

    document.getElementById('auto-rest-toggle').checked = Boolean(appState.autoRest);
    document.getElementById('wakelock-toggle').checked = Boolean(appState.wakeLockEnabled);
    document.getElementById('notif-toggle').checked = Boolean(appState.notificationsEnabled);

    renderAll();
    updateOfflineBadge();

    TIMER.init(
      {
        onTick: (snap) => renderTimerDock(snap),
        onFinish: (finishedLabel) => {
          const dock = document.getElementById('timer-dock');
          if (dock) {
            dock.classList.add('alarm-active');
            clearTimeout(alarmClearTimeout);
            alarmClearTimeout = setTimeout(() => {
              dock.classList.remove('alarm-active');
            }, 3400);
          }
          showToast('Tiempo terminado: ' + finishedLabel, '🔔');
        },
        onWakeLockChange: (active, reason) => updateWakeLockUI(active, reason)
      },
      { notificationsEnabled: appState.notificationsEnabled }
    );

    if (appState.wakeLockEnabled) {
      TIMER.setWakeLockEnabled(true);
    }

    document.addEventListener('click', handleActionClick);
    document.addEventListener('input', handleInputChange);
    document.addEventListener('change', handleSelectChange);
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && currentModal) closeAllModals();
    });
    window.addEventListener('online', updateOfflineBadge);
    window.addEventListener('offline', updateOfflineBadge);

    registerServiceWorker();
  }

  document.addEventListener('DOMContentLoaded', init);
})();

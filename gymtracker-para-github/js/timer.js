/* Temporizador calculado con la hora real (Date.now) para no atrasarse con el celular bloqueado.
   Incluye Screen Wake Lock, sonido local (Web Audio API), vibración y notificaciones opcionales. */
(function () {
  window.GT = window.GT || {};

  const TIMER_KEY = 'gymtracker_tactico_timer_v1';

  let state = {
    mode: 'countdown', // 'countdown' | 'stopwatch'
    running: false,
    durationMs: 60000,
    remainingMs: 60000,
    endAt: null,
    startedAt: null,
    elapsedMs: 0,
    label: 'Listo',
    alarmFired: false
  };

  let tickInterval = null;
  let audioCtx = null;
  let wakeLockSentinel = null;
  let wakeLockDesired = false;
  let listeners = {
    onTick: null,
    onFinish: null,
    onWakeLockChange: null
  };

  function load() {
    try {
      const raw = localStorage.getItem(TIMER_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          state = Object.assign({}, state, parsed);
        }
      }
    } catch (e) {
      // Ignorar errores de almacenamiento
    }
  }

  function persist() {
    try {
      localStorage.setItem(TIMER_KEY, JSON.stringify(state));
    } catch (e) {
      // Ignorar errores de almacenamiento
    }
  }

  function ensureAudioUnlocked() {
    try {
      const AudioCtor = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtor) return null;
      if (!audioCtx) {
        audioCtx = new AudioCtor();
      }
      if (audioCtx.state === 'suspended') {
        audioCtx.resume().catch(() => {});
      }
      return audioCtx;
    } catch (e) {
      return null;
    }
  }

  function playDoubleBeep() {
    try {
      const ctx = ensureAudioUnlocked();
      if (!ctx) return false;
      const playTone = (startTime, freq, duration) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, startTime);
        gain.gain.setValueAtTime(0.001, startTime);
        gain.gain.exponentialRampToValueAtTime(0.4, startTime + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(startTime);
        osc.stop(startTime + duration);
      };
      const now = ctx.currentTime;
      playTone(now, 880, 0.2);
      playTone(now + 0.25, 1174.66, 0.32);
      return true;
    } catch (e) {
      return false;
    }
  }

  function triggerVibration() {
    try {
      if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        navigator.vibrate([250, 120, 350, 120, 400]);
        return true;
      }
    } catch (e) {
      // Algunos navegadores bloquean vibrate sin interacción
    }
    return false;
  }

  function sendLocalNotification(title, body) {
    try {
      if (typeof Notification === 'undefined' || Notification.permission !== 'granted') {
        return;
      }
      const opts = {
        body: body,
        icon: './icons/icon-192.png',
        badge: './icons/icon-192.png',
        tag: 'gymtracker-rest-timer',
        renotify: true,
        vibrate: [250, 120, 350, 120, 400]
      };
      if (navigator.serviceWorker && navigator.serviceWorker.ready) {
        navigator.serviceWorker.ready
          .then((reg) => reg.showNotification(title, opts))
          .catch(() => {
            try {
              new Notification(title, opts);
            } catch (err) {
              // Ignorar
            }
          });
      } else {
        new Notification(title, opts);
      }
    } catch (e) {
      // Ignorar si no soportado
    }
  }

  // Cálculo puro basado en reloj real (nunca depende de contar ticks)
  function getCurrentMs(nowTs) {
    const now = typeof nowTs === 'number' ? nowTs : Date.now();
    if (state.mode === 'countdown') {
      if (!state.running || state.endAt === null) {
        return Math.max(0, state.remainingMs);
      }
      return Math.max(0, state.endAt - now);
    }
    if (!state.running || state.startedAt === null) {
      return Math.max(0, state.elapsedMs);
    }
    return Math.max(0, now - state.startedAt);
  }

  function evaluateClock(nowTs, allowNotifications) {
    const now = typeof nowTs === 'number' ? nowTs : Date.now();
    const ms = getCurrentMs(now);

    if (state.mode === 'countdown' && state.running && ms <= 0) {
      const firedLabel = state.label || 'Descanso';
      state.running = false;
      state.endAt = null;
      state.remainingMs = 0;
      const shouldFire = !state.alarmFired;
      state.alarmFired = true;
      persist();
      stopLoop();

      if (shouldFire) {
        playDoubleBeep();
        triggerVibration();
        if (allowNotifications) {
          sendLocalNotification('Descanso terminado', firedLabel + ' • ¡Siguiente serie!');
        }
        if (typeof listeners.onFinish === 'function') {
          listeners.onFinish(firedLabel);
        }
      }
    }

    if (typeof listeners.onTick === 'function') {
      listeners.onTick(getSnapshot(now));
    }
    return ms;
  }

  function startLoop(allowNotifications) {
    stopLoop();
    tickInterval = setInterval(() => {
      evaluateClock(Date.now(), allowNotifications);
    }, 250);
  }

  function stopLoop() {
    if (tickInterval !== null) {
      clearInterval(tickInterval);
      tickInterval = null;
    }
  }

  function getSnapshot(nowTs) {
    const ms = getCurrentMs(nowTs);
    return {
      mode: state.mode,
      running: state.running,
      currentMs: ms,
      durationMs: state.durationMs,
      label: state.label,
      alarmFired: state.alarmFired,
      wakeLockActive: Boolean(wakeLockSentinel)
    };
  }

  function formatMs(ms) {
    const totalSecs = Math.max(0, Math.ceil(ms / 1000));
    const mins = Math.floor(totalSecs / 60);
    const secs = totalSecs % 60;
    return String(mins).padStart(2, '0') + ':' + String(secs).padStart(2, '0');
  }

  function formatStopwatchMs(ms) {
    const totalSecs = Math.max(0, Math.floor(ms / 1000));
    const mins = Math.floor(totalSecs / 60);
    const secs = totalSecs % 60;
    return String(mins).padStart(2, '0') + ':' + String(secs).padStart(2, '0');
  }

  function startCountdown(seconds, label, options) {
    ensureAudioUnlocked();
    const now = options && typeof options.now === 'number' ? options.now : Date.now();
    const allowNotif = Boolean(options && options.notificationsEnabled);
    const durMs = Math.max(1000, Math.round(Number(seconds) * 1000));

    state.mode = 'countdown';
    state.durationMs = durMs;
    state.remainingMs = durMs;
    state.endAt = now + durMs;
    state.startedAt = null;
    state.elapsedMs = 0;
    state.running = true;
    state.alarmFired = false;
    state.label = label || 'Descanso';

    persist();
    startLoop(allowNotif);
    if (typeof listeners.onTick === 'function') listeners.onTick(getSnapshot(now));
  }

  function setMode(mode, options) {
    stopLoop();
    const allowNotif = Boolean(options && options.notificationsEnabled);
    if (mode === 'stopwatch') {
      state.mode = 'stopwatch';
      state.running = false;
      state.startedAt = null;
      state.elapsedMs = 0;
      state.endAt = null;
      state.label = 'Cronómetro libre';
      state.alarmFired = false;
    } else {
      state.mode = 'countdown';
      state.running = false;
      state.endAt = null;
      state.remainingMs = state.durationMs || 60000;
      state.startedAt = null;
      state.label = 'Listo';
      state.alarmFired = false;
    }
    persist();
    if (allowNotif) {
      // solo preservamos firma consistente
    }
    if (typeof listeners.onTick === 'function') listeners.onTick(getSnapshot());
  }

  function toggleRun(options) {
    ensureAudioUnlocked();
    const now = options && typeof options.now === 'number' ? options.now : Date.now();
    const allowNotif = Boolean(options && options.notificationsEnabled);

    if (state.running) {
      if (state.mode === 'countdown') {
        state.remainingMs = getCurrentMs(now);
        state.endAt = null;
      } else {
        state.elapsedMs = getCurrentMs(now);
        state.startedAt = null;
      }
      state.running = false;
      stopLoop();
      persist();
      if (typeof listeners.onTick === 'function') listeners.onTick(getSnapshot(now));
      return false;
    }

    if (state.mode === 'countdown') {
      if (state.remainingMs <= 0) {
        state.remainingMs = state.durationMs || 60000;
      }
      state.endAt = now + state.remainingMs;
      state.alarmFired = false;
    } else {
      state.startedAt = now - state.elapsedMs;
    }
    state.running = true;
    persist();
    startLoop(allowNotif);
    if (typeof listeners.onTick === 'function') listeners.onTick(getSnapshot(now));
    return true;
  }

  function adjustSeconds(deltaSecs, options) {
    if (state.mode !== 'countdown') return;
    ensureAudioUnlocked();
    const now = options && typeof options.now === 'number' ? options.now : Date.now();
    const deltaMs = Number(deltaSecs) * 1000;
    const current = getCurrentMs(now);
    const next = Math.max(5000, current + deltaMs);

    state.remainingMs = next;
    state.alarmFired = false;
    if (state.running) {
      state.endAt = now + next;
    } else {
      state.durationMs = next;
    }
    persist();
    if (typeof listeners.onTick === 'function') listeners.onTick(getSnapshot(now));
  }

  function reset(options) {
    stopLoop();
    const now = options && typeof options.now === 'number' ? options.now : Date.now();
    state.running = false;
    state.alarmFired = false;
    if (state.mode === 'countdown') {
      state.endAt = null;
      state.remainingMs = state.durationMs || 60000;
    } else {
      state.startedAt = null;
      state.elapsedMs = 0;
    }
    persist();
    if (typeof listeners.onTick === 'function') listeners.onTick(getSnapshot(now));
  }

  // Screen Wake Lock (mantener pantalla encendida durante la sesión)
  async function requestWakeLock() {
    if (!wakeLockDesired) return false;
    if (typeof navigator === 'undefined' || !navigator.wakeLock || typeof navigator.wakeLock.request !== 'function') {
      if (typeof listeners.onWakeLockChange === 'function') listeners.onWakeLockChange(false, 'unsupported');
      return false;
    }
    try {
      if (wakeLockSentinel) return true;
      wakeLockSentinel = await navigator.wakeLock.request('screen');
      wakeLockSentinel.addEventListener('release', () => {
        wakeLockSentinel = null;
        if (typeof listeners.onWakeLockChange === 'function') {
          listeners.onWakeLockChange(false, 'released');
        }
      });
      if (typeof listeners.onWakeLockChange === 'function') {
        listeners.onWakeLockChange(true, 'active');
      }
      return true;
    } catch (e) {
      wakeLockSentinel = null;
      if (typeof listeners.onWakeLockChange === 'function') {
        listeners.onWakeLockChange(false, 'blocked');
      }
      return false;
    }
  }

  async function setWakeLockEnabled(enabled) {
    wakeLockDesired = Boolean(enabled);
    if (!wakeLockDesired) {
      if (wakeLockSentinel) {
        try {
          await wakeLockSentinel.release();
        } catch (e) {
          // Ignorar
        }
        wakeLockSentinel = null;
      }
      if (typeof listeners.onWakeLockChange === 'function') {
        listeners.onWakeLockChange(false, 'off');
      }
      return false;
    }
    return requestWakeLock();
  }

  async function requestNotificationPermission() {
    if (typeof Notification === 'undefined') {
      return 'unsupported';
    }
    if (Notification.permission === 'granted') return 'granted';
    if (Notification.permission === 'denied') return 'denied';
    try {
      return await Notification.requestPermission();
    } catch (e) {
      return 'denied';
    }
  }

  function init(cbs, options) {
    listeners = Object.assign({}, listeners, cbs || {});
    load();
    const allowNotif = Boolean(options && options.notificationsEnabled);

    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') {
          evaluateClock(Date.now(), allowNotif);
          if (wakeLockDesired) {
            requestWakeLock();
          }
        }
      });
    }
    if (typeof window !== 'undefined') {
      window.addEventListener('focus', () => evaluateClock(Date.now(), allowNotif));
      window.addEventListener('pageshow', () => evaluateClock(Date.now(), allowNotif));
    }

    if (state.running) {
      evaluateClock(Date.now(), allowNotif);
      if (state.running) startLoop(allowNotif);
    } else if (typeof listeners.onTick === 'function') {
      listeners.onTick(getSnapshot());
    }
  }

  window.GT.TIMER = {
    init,
    getSnapshot,
    getCurrentMs,
    evaluateClock,
    formatMs,
    formatStopwatchMs,
    startCountdown,
    setMode,
    toggleRun,
    adjustSeconds,
    reset,
    ensureAudioUnlocked,
    setWakeLockEnabled,
    requestNotificationPermission,
    sendLocalNotification
  };
})();

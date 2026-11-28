(() => {
  const STORAGE_KEY = "ejercitando_sound_muted";
  let audioCtx = null;
  let audioOut = null;
  let soundEnabled = true;

  try {
    soundEnabled = window.localStorage?.getItem(STORAGE_KEY) !== "1";
  } catch {
    soundEnabled = true;
  }

  function saveMutePreference() {
    try {
      window.localStorage?.setItem(STORAGE_KEY, soundEnabled ? "0" : "1");
    } catch {
      // Ignorar si almacenamiento local no está disponible
    }
  }

  function getAudioOutput() {
    if (!soundEnabled || typeof window === "undefined") return null;
    if (typeof document !== "undefined" && document.hidden) return null;
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return null;
    if (!audioCtx) {
      audioCtx = new AudioContextClass();
      if (typeof audioCtx.createDynamicsCompressor === "function") {
        const comp = audioCtx.createDynamicsCompressor();
        comp.threshold.value = -14;
        comp.knee.value = 12;
        comp.ratio.value = 4;
        comp.attack.value = 0.003;
        comp.release.value = 0.15;
        comp.connect(audioCtx.destination);
        audioOut = comp;
      } else {
        audioOut = audioCtx.destination;
      }
    }
    if (audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
    return { ctx: audioCtx, dest: audioOut };
  }

  function playTone(freq, duration, { type = "sine", gain = 0.15, delay = 0, endFreq = null } = {}) {
    const audio = getAudioOutput();
    if (!audio) return;
    const { ctx, dest } = audio;
    const start = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const vol = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    if (endFreq) osc.frequency.exponentialRampToValueAtTime(endFreq, start + duration);
    vol.gain.setValueAtTime(0.0001, start);
    vol.gain.linearRampToValueAtTime(gain, start + 0.01);
    vol.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    osc.connect(vol);
    vol.connect(dest);
    osc.start(start);
    osc.stop(start + duration + 0.025);
  }

  const EFFECTS = {
    tap() {
      playTone(540, 0.055, { gain: 0.13, endFreq: 390 });
    },
    type() {
      playTone(660, 0.036, { gain: 0.1, endFreq: 540 });
    },
    page() {
      playTone(320, 0.09, { type: "triangle", gain: 0.13, endFreq: 455 });
      playTone(540, 0.07, { gain: 0.08, delay: 0.04, endFreq: 620 });
    },
    next() {
      playTone(330, 0.095, { type: "triangle", gain: 0.14, endFreq: 470 });
      playTone(580, 0.075, { gain: 0.09, delay: 0.035, endFreq: 660 });
    },
    prev() {
      playTone(430, 0.09, { type: "triangle", gain: 0.13, endFreq: 300 });
    },
    open() {
      playTone(460, 0.08, { gain: 0.13, endFreq: 640 });
    },
    close() {
      playTone(520, 0.07, { gain: 0.11, endFreq: 370 });
    },
    toggle() {
      playTone(560, 0.06, { gain: 0.13, endFreq: 680 });
    },
    stamp() {
      playTone(190, 0.085, { type: "triangle", gain: 0.18, endFreq: 95 });
      playTone(523.25, 0.09, { gain: 0.13, delay: 0.03, endFreq: 659.25 });
    },
    error() {
      playTone(235, 0.16, { type: "triangle", gain: 0.16, endFreq: 150 });
    },
    focus() {
      playTone(290, 0.5, { gain: 0.14, endFreq: 580 });
      playTone(659.25, 0.18, { gain: 0.16, delay: 0.44 });
    },
    word() {
      playTone(523.25, 0.1, { gain: 0.15 });
      playTone(659.25, 0.15, { gain: 0.16, delay: 0.07 });
    },
    success() {
      playTone(523.25, 0.1, { gain: 0.15 });
      playTone(659.25, 0.1, { gain: 0.16, delay: 0.07 });
      playTone(783.99, 0.16, { gain: 0.17, delay: 0.14 });
      playTone(1046.5, 0.22, { gain: 0.14, delay: 0.22 });
    }
  };

  function play(kind) {
    if (!soundEnabled) return;
    const handler = EFFECTS[kind];
    if (handler) handler();
  }

  function applyToggleUi(btn) {
    if (!btn) return;
    btn.textContent = soundEnabled ? "🔊" : "🔇";
    btn.setAttribute("aria-pressed", String(!soundEnabled));
    btn.setAttribute("aria-label", soundEnabled ? "Silenciar sonidos" : "Activar sonidos");
    btn.title = soundEnabled ? "Sonidos activados" : "Sonidos silenciados";
  }

  function bindToggleButton(btn, { toggleEffect = "toggle" } = {}) {
    if (!btn) return;
    applyToggleUi(btn);
    btn.addEventListener("click", () => {
      soundEnabled = !soundEnabled;
      saveMutePreference();
      applyToggleUi(btn);
      if (soundEnabled) play(toggleEffect);
    });
  }

  if (typeof document !== "undefined") {
    document.addEventListener("visibilitychange", () => {
      if (document.hidden && audioCtx && audioCtx.state === "running") {
        audioCtx.suspend().catch(() => {});
      }
    });
  }

  window.TallerAudio = {
    play,
    bindToggleButton,
    isEnabled: () => soundEnabled
  };
})();

/**
 * Bộ điều khiển âm thanh Noel (Web Audio hộp nhạc + hỗ trợ MP3 từ config.js)
 */
(function () {
  const cfg = window.NOEL_CONFIG || {};
  let ctx = null;
  let playing = false;
  let melodyTimer = null;
  let noteIndex = 0;
  let htmlAudio = null;
  let muted = false;

  // Tần số các nốt nhạc (Hz)
  const N = {
    C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.00, A4: 440.00, B4: 493.88,
    C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99, A5: 880.00, B5: 987.77,
    C6: 1046.50, R: 0
  };

  // Giai điệu hộp nhạc: We Wish You a Merry Christmas + Jingle Bells
  const MELODY = [
    // We Wish You a Merry Christmas
    [N.G4, 1], [N.C5, 1], [N.C5, 0.5], [N.D5, 0.5], [N.C5, 0.5], [N.B4, 0.5],
    [N.A4, 1], [N.A4, 1], [N.A4, 1], [N.D5, 1], [N.D5, 0.5], [N.E5, 0.5],
    [N.D5, 0.5], [N.C5, 0.5], [N.B4, 1], [N.G4, 1], [N.G4, 1], [N.E5, 1],
    [N.E5, 0.5], [N.F5, 0.5], [N.E5, 0.5], [N.D5, 0.5], [N.C5, 1], [N.A4, 1],
    [N.G4, 0.5], [N.G4, 0.5], [N.A4, 1], [N.D5, 1], [N.B4, 1], [N.C5, 2], [N.R, 0.5],
    // Jingle Bells chorus
    [N.E5, 1], [N.E5, 1], [N.E5, 2],
    [N.E5, 1], [N.E5, 1], [N.E5, 2],
    [N.E5, 1], [N.G5, 1], [N.C5, 1.5], [N.D5, 0.5], [N.E5, 3], [N.R, 1],
    [N.F5, 1], [N.F5, 1], [N.F5, 1.5], [N.F5, 0.5],
    [N.F5, 1], [N.E5, 1], [N.E5, 1], [N.E5, 0.5], [N.E5, 0.5],
    [N.E5, 1], [N.D5, 1], [N.D5, 1], [N.E5, 1], [N.D5, 2], [N.G5, 2]
  ];

  const BEAT_MS = 380;

  function ensureContext() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) ctx = new AC();
    }
    if (ctx && ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function playMusicBoxNote(freq, durationSec) {
    if (!freq || muted) return;
    const ac = ensureContext();
    if (!ac) return;
    const now = ac.currentTime;

    // Âm chính (triangle êm) + hài âm cao (sine lấp lánh như hộp nhạc)
    const osc1 = ac.createOscillator();
    const osc2 = ac.createOscillator();
    const gain = ac.createGain();
    const gain2 = ac.createGain();

    osc1.type = "triangle";
    osc1.frequency.setValueAtTime(freq, now);
    osc2.type = "sine";
    osc2.frequency.setValueAtTime(freq * 2, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.09, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + Math.max(0.45, durationSec * 1.4));

    gain2.gain.setValueAtTime(0.0001, now);
    gain2.gain.exponentialRampToValueAtTime(0.03, now + 0.015);
    gain2.gain.exponentialRampToValueAtTime(0.0001, now + 0.35);

    osc1.connect(gain);
    osc2.connect(gain2);
    gain2.connect(gain);
    gain.connect(ac.destination);

    osc1.start(now);
    osc2.start(now);
    const stopAt = now + Math.max(0.5, durationSec * 1.5);
    osc1.stop(stopAt);
    osc2.stop(stopAt);
  }

  function scheduleNext() {
    if (!playing) return;
    const [freq, beats] = MELODY[noteIndex % MELODY.length];
    noteIndex = (noteIndex + 1) % MELODY.length;
    const durMs = beats * BEAT_MS;
    if (freq > 0) {
      playMusicBoxNote(freq, durMs / 1000);
    }
    melodyTimer = setTimeout(scheduleNext, durMs);
  }

  function start() {
    if (cfg.musicUrl) {
      if (!htmlAudio) {
        htmlAudio = new Audio(cfg.musicUrl);
        htmlAudio.loop = true;
        htmlAudio.volume = 0.65;
      }
      muted = false;
      playing = true;
      htmlAudio.play().catch(() => {});
      syncButtons();
      return;
    }
    ensureContext();
    if (playing) return;
    muted = false;
    playing = true;
    scheduleNext();
    syncButtons();
  }

  function stop() {
    playing = false;
    muted = true;
    if (melodyTimer) {
      clearTimeout(melodyTimer);
      melodyTimer = null;
    }
    if (htmlAudio) {
      htmlAudio.pause();
    }
    syncButtons();
  }

  function toggle() {
    if (playing) {
      stop();
    } else {
      start();
    }
    return playing;
  }

  function isPlaying() {
    return playing;
  }

  function playTone(freq, type, vol, dur, delay = 0) {
    if (muted) return;
    const ac = ensureContext();
    if (!ac) return;
    const t = ac.currentTime + delay;
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g);
    g.connect(ac.destination);
    osc.start(t);
    osc.stop(t + dur + 0.05);
  }

  function playChime(pitchIndex = 0) {
    const scale = [N.C5, N.D5, N.E5, N.G5, N.A5, N.C6];
    const f = scale[pitchIndex % scale.length];
    playTone(f, "sine", 0.14, 0.55, 0);
    playTone(f * 1.5, "triangle", 0.05, 0.35, 0.05);
  }

  function playPop() {
    if (muted) return;
    const ac = ensureContext();
    if (!ac) return;
    const t = ac.currentTime;
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(220, t);
    osc.frequency.exponentialRampToValueAtTime(720, t + 0.09);
    g.gain.setValueAtTime(0.16, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);
    osc.connect(g);
    g.connect(ac.destination);
    osc.start(t);
    osc.stop(t + 0.18);
  }

  function playPageTurn() {
    playTone(580, "sine", 0.06, 0.12, 0);
    playTone(760, "sine", 0.05, 0.16, 0.05);
  }

  function playSuccess() {
    const chord = [N.C5, N.E5, N.G5, N.C6];
    chord.forEach((f, i) => {
      playTone(f, "triangle", 0.11, 0.65, i * 0.08);
    });
  }

  function syncButtons() {
    const icon = playing ? "♪" : "🔇";
    const label = playing ? "Tắt nhạc" : "Bật nhạc";
    document.querySelectorAll("[data-audio-toggle]").forEach((btn) => {
      if (btn.classList.contains("hud-icon-btn")) {
        btn.textContent = icon;
        btn.classList.toggle("is-muted", !playing);
        btn.setAttribute("aria-label", label);
      } else {
        btn.textContent = playing ? "♪ Tắt nhạc" : "🔇 Bật nhạc";
      }
    });
  }

  window.NoelAudio = {
    start,
    stop,
    toggle,
    isPlaying,
    playChime,
    playPop,
    playPageTurn,
    playSuccess,
    syncButtons
  };
})();

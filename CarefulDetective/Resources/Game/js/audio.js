(function (global) {
  'use strict';

  const CD = (global.CD = global.CD || {});
  let ctx = null;

  function ensureContext() {
    if (CD.Storage && CD.Storage.getSettings && !CD.Storage.getSettings().sfxEnabled) {
      return null;
    }
    if (!ctx) {
      const AudioCtx = global.AudioContext || global.webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(function () {});
    }
    return ctx;
  }

  function playTone(freq, duration, type, startDelay, volume) {
    const c = ensureContext();
    if (!c) return;
    const now = c.currentTime + (startDelay || 0);
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume || 0.14, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function playTap() {
    playTone(540, 0.06, 'triangle', 0, 0.08);
  }

  function playScanReady() {
    playTone(660, 0.09, 'sine', 0, 0.08);
    playTone(880, 0.12, 'sine', 0.07, 0.08);
  }

  function playCorrect() {
    playTone(523.25, 0.12, 'triangle', 0, 0.14);
    playTone(659.25, 0.12, 'triangle', 0.09, 0.14);
    playTone(783.99, 0.16, 'triangle', 0.18, 0.15);
    playTone(1046.5, 0.26, 'sine', 0.28, 0.14);
  }

  function playOops() {
    playTone(340, 0.14, 'sawtooth', 0, 0.07);
    playTone(260, 0.22, 'triangle', 0.12, 0.09);
  }

  function playRushWarning() {
    playTone(440, 0.09, 'sine', 0, 0.08);
    playTone(400, 0.09, 'sine', 0.1, 0.08);
  }

  function playFanfare() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 987.77, 1046.5];
    const times = [0, 0.1, 0.2, 0.3, 0.45, 0.56];
    const durs = [0.11, 0.11, 0.11, 0.15, 0.1, 0.38];
    for (let i = 0; i < notes.length; i++) {
      playTone(notes[i], durs[i], 'triangle', times[i], 0.14);
    }
  }

  CD.Audio = {
    playTap,
    playScanReady,
    playCorrect,
    playOops,
    playRushWarning,
    playFanfare
  };
})(typeof window !== 'undefined' ? window : globalThis);

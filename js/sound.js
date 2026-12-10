(function () {
  'use strict';

  let ctx = null;
  let muted = false;

  function ensureCtx() {
    if (muted) return null;
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function tone(freq, duration, type, volume, delay, endFreq) {
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime + (delay || 0);
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume || 0.14, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function noiseBurst(duration, volume, filterFreq, delay) {
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime + (delay || 0);
    const bufferSize = Math.floor(c.sampleRate * duration);
    const buffer = c.createBuffer(1, bufferSize, c.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.35));
    }
    const src = c.createBufferSource();
    src.buffer = buffer;

    const filter = c.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(filterFreq || 900, now);

    const gain = c.createGain();
    gain.gain.setValueAtTime(volume || 0.15, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(c.destination);
    src.start(now);
  }

  window.RematchSound = {
    isMuted() {
      return muted;
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    playClick() {
      tone(640, 0.045, 'triangle', 0.07, 0, 420);
    },
    playKick() {
      tone(165, 0.11, 'sine', 0.22, 0, 52);
      noiseBurst(0.06, 0.12, 1200, 0);
    },
    playHardShot() {
      tone(190, 0.17, 'triangle', 0.28, 0, 40);
      noiseBurst(0.11, 0.2, 850, 0);
    },
    playWallBounce() {
      tone(520, 0.09, 'triangle', 0.14, 0, 290);
      tone(980, 0.06, 'sine', 0.09, 0.005, 620);
      noiseBurst(0.05, 0.08, 2200, 0);
    },
    playBlock() {
      // Heavy comedic chest/glove thud
      tone(125, 0.14, 'square', 0.14, 0, 55);
      noiseBurst(0.09, 0.18, 480, 0);
    },
    playDribble() {
      tone(340, 0.06, 'sine', 0.09, 0, 520);
    },
    playBubble() {
      tone(540, 0.06, 'sine', 0.08, 0, 820);
    },
    playWhistle() {
      const c = ensureCtx();
      if (!c) return;
      const now = c.currentTime;
      const osc = c.createOscillator();
      const lfo = c.createOscillator();
      const lfoGain = c.createGain();
      const gain = c.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(2650, now);
      lfo.frequency.setValueAtTime(36, now);
      lfoGain.gain.setValueAtTime(110, now);

      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.1, now + 0.03);
      gain.gain.setValueAtTime(0.09, now + 0.22);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.34);

      osc.connect(gain);
      gain.connect(c.destination);
      osc.start(now);
      lfo.start(now);
      osc.stop(now + 0.36);
      lfo.stop(now + 0.36);
    },
    playGoal() {
      // Upbeat synth stadium fanfare
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((n, idx) => {
        tone(n, 0.24, 'triangle', 0.14, idx * 0.085);
      });
      tone(1046.5, 0.42, 'sine', 0.12, 0.35);
    },
    playSuccess() {
      tone(523.25, 0.14, 'triangle', 0.12, 0);
      tone(783.99, 0.24, 'triangle', 0.13, 0.09);
    },
    playFail() {
      // Classic sad descending trombone
      tone(311.13, 0.22, 'sawtooth', 0.09, 0, 298);
      tone(293.66, 0.22, 'sawtooth', 0.09, 0.2, 280);
      tone(277.18, 0.24, 'sawtooth', 0.09, 0.4, 260);
      tone(261.63, 0.48, 'sawtooth', 0.1, 0.62, 215);
    }
  };
})();

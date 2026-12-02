// audio.js — all sounds are synthesized live with WebAudio; no audio files are loaded.
// A tiny pentatonic music loop plays while the garden is open, and actions chirp.

const AudioGarden = {
  ctx: null,
  enabled: true,
  musicTimer: null,
  musicStep: 0,

  ensure() {
    if (!this.ctx) {
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (AC) this.ctx = new AC();
      } catch (e) {
        this.ctx = null;
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
    return this.ctx;
  },

  tone(freq, dur, type, vol, when = 0) {
    if (!this.enabled) return;
    const ctx = this.ensure();
    if (!ctx) return;
    const t0 = ctx.currentTime + when;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(vol || 0.12, t0 + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  },

  noise(dur, vol) {
    if (!this.enabled) return;
    const ctx = this.ensure();
    if (!ctx) return;
    const len = Math.floor(ctx.sampleRate * dur);
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const gain = ctx.createGain();
    gain.gain.value = vol || 0.08;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 1200;
    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start();
  },

  plant() {
    this.tone(320, 0.12, 'triangle', 0.14);
    this.tone(480, 0.14, 'triangle', 0.1, 0.06);
  },

  water() {
    this.noise(0.35, 0.09);
    this.tone(660, 0.1, 'sine', 0.05, 0.05);
  },

  harvest() {
    this.tone(523, 0.12, 'triangle', 0.14);
    this.tone(659, 0.12, 'triangle', 0.14, 0.07);
    this.tone(784, 0.2, 'triangle', 0.16, 0.14);
  },

  coin() {
    this.tone(988, 0.1, 'sine', 0.1);
    this.tone(1319, 0.18, 'sine', 0.1, 0.07);
  },

  error() {
    this.tone(180, 0.16, 'square', 0.05);
  },

  grub() {
    this.tone(220, 0.08, 'square', 0.08);
    this.tone(330, 0.1, 'square', 0.08, 0.06);
  },

  dayChime() {
    const notes = [523, 587, 659, 784];
    notes.forEach((n, i) => this.tone(n, 0.22, 'triangle', 0.1, i * 0.1));
  },

  startMusic() {
    if (this.musicTimer) return;
    // A slow pentatonic wander: one soft note every 0.9s.
    const scale = [262, 294, 330, 392, 440, 523, 587];
    this.musicTimer = setInterval(() => {
      if (!this.enabled) return;
      this.musicStep += 1;
      const note = scale[Math.floor(Math.random() * scale.length)];
      this.tone(note, 0.8, 'sine', 0.035);
      if (this.musicStep % 8 === 0) this.tone(note / 2, 1.2, 'sine', 0.03);
    }, 900);
  },

  stopMusic() {
    if (this.musicTimer) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  },

  toggle() {
    this.enabled = !this.enabled;
    if (!this.enabled) this.stopMusic();
    else this.startMusic();
    return this.enabled;
  },
};

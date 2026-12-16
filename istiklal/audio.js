// Street sound made in the browser: a soft crowd murmur, distant gulls, and
// the tram bell. It stays off until the visitor turns it on.
export class Sound {
  constructor() { this.on = false; this.ctx = null; }

  start() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      const c = this.ctx = new AC();
      this.master = c.createGain(); this.master.gain.value = 0; this.master.connect(c.destination);
      // murmur: brown noise through a band-pass that slowly wanders
      const len = c.sampleRate * 4, buf = c.createBuffer(2, len, c.sampleRate);
      for (let ch = 0; ch < 2; ch++) { const d = buf.getChannelData(ch); let last = 0; for (let i = 0; i < len; i++) { last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02; d[i] = last * 3.2; } }
      const src = c.createBufferSource(); src.buffer = buf; src.loop = true;
      const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 520; bp.Q.value = 0.6;
      const lfo = c.createOscillator(); lfo.frequency.value = 0.07; const lg = c.createGain(); lg.gain.value = 180; lfo.connect(lg).connect(bp.frequency); lfo.start();
      this.murmur = c.createGain(); this.murmur.gain.value = 0.5;
      src.connect(bp).connect(this.murmur).connect(this.master); src.start();
      this.rumbleGain = c.createGain(); this.rumbleGain.gain.value = 0;
      const rb = c.createBufferSource(); rb.buffer = buf; rb.loop = true;
      const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 120;
      rb.connect(lp).connect(this.rumbleGain).connect(this.master); rb.start();
      this.gullT = 6;
    }
    this.ctx.resume();
    this.master.gain.setTargetAtTime(0.55, this.ctx.currentTime, 0.4);
    this.on = true; return true;
  }

  stop() { if (this.ctx) this.master.gain.setTargetAtTime(0, this.ctx.currentTime, 0.2); this.on = false; }

  bell(level = 1) {
    if (!this.on) return;
    const c = this.ctx, t = c.currentTime;
    for (const [k, delay] of [[0, 0], [1, 0.32]]) {
      for (const [f, g] of [[1046, 0.5], [2093, 0.18], [2830, 0.12], [3520, 0.06]]) {
        const o = c.createOscillator(), a = c.createGain();
        o.frequency.value = f * (k ? 0.94 : 1); o.type = 'sine';
        a.gain.setValueAtTime(0, t + delay); a.gain.linearRampToValueAtTime(g * 0.5 * level, t + delay + 0.005);
        a.gain.exponentialRampToValueAtTime(0.0001, t + delay + 1.4);
        o.connect(a).connect(this.master); o.start(t + delay); o.stop(t + delay + 1.5);
      }
    }
  }

  gull() {
    const c = this.ctx, t = c.currentTime;
    for (let i = 0; i < 2; i++) {
      const o = c.createOscillator(), a = c.createGain(), s = t + i * 0.35;
      o.type = 'triangle'; o.frequency.setValueAtTime(1500, s); o.frequency.exponentialRampToValueAtTime(900, s + 0.28);
      a.gain.setValueAtTime(0, s); a.gain.linearRampToValueAtTime(0.03, s + 0.04); a.gain.exponentialRampToValueAtTime(0.0001, s + 0.3);
      o.connect(a).connect(this.master); o.start(s); o.stop(s + 0.32);
    }
  }

  update(dt, tramDist, night) {
    if (!this.on) return;
    const t = this.ctx.currentTime;
    this.rumbleGain.gain.setTargetAtTime(Math.max(0, 1 - tramDist / 30) * 0.9, t, 0.3);
    this.murmur.gain.setTargetAtTime(0.55 - night * 0.25, t, 1);
    if ((this.gullT -= dt) < 0) { this.gullT = 12 + Math.random() * 20; if (night < 0.5) this.gull(); }
  }
}

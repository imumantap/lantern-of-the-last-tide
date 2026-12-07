// Lantern of the Last Tide — sound, synthesized live with WebAudio.
// One job: bleeps and waves. No audio files: every sound is built in code.

export function createSfx() {
  let ctx = null;
  let ambience = null;

  function ensure() {
    if (ctx) return ctx;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      ctx = new AudioCtx();
    } catch {
      ctx = null;
    }
    return ctx;
  }

  function tone(freq, dur, type, gain, when = 0) {
    if (!ctx) return;
    const t = ctx.currentTime + when;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + dur + 0.05);
  }

  return {
    unlock() {
      const audio = ensure();
      if (audio && audio.state === 'suspended') audio.resume().catch(() => {});
      if (audio && !ambience) {
        // Soft waves: looped filtered noise, barely there.
        const len = audio.sampleRate * 3;
        const buffer = audio.createBuffer(1, len, audio.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < len; i += 1) {
          data[i] = (Math.random() * 2 - 1) * (0.5 + 0.5 * Math.sin((i / len) * Math.PI * 2));
        }
        const src = audio.createBufferSource();
        src.buffer = buffer;
        src.loop = true;
        const filter = audio.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 420;
        const g = audio.createGain();
        g.gain.value = 0.035;
        src.connect(filter);
        filter.connect(g);
        g.connect(audio.destination);
        src.start();
        ambience = src;
      }
    },
    click() {
      if (!ensure()) return;
      tone(660, 0.07, 'triangle', 0.08);
    },
    pickup() {
      if (!ensure()) return;
      tone(880, 0.1, 'sine', 0.12);
      tone(1318, 0.14, 'sine', 0.1, 0.08);
    },
    door() {
      if (!ensure()) return;
      tone(220, 0.25, 'sawtooth', 0.04);
      tone(180, 0.3, 'sawtooth', 0.04, 0.12);
    },
    success() {
      if (!ensure()) return;
      [523, 659, 784, 1046].forEach((freq, i) => tone(freq, 0.22, 'sine', 0.12, i * 0.11));
    },
    /** A small sound for what just happened: a pickup chime, a door, or the lamp. */
    afterAction(state) {
      if (state.flags.lampLit) this.success();
      else if (state.flags.doorUnlocked && state.scene === 'cottage') this.door();
      else if (state.dialogue) this.pickup();
    },
  };
}

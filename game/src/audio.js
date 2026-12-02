// Sound, synthesised with WebAudio — no audio files, no network. Accept is a rising two-note
// blip, a reject a low thud, a riot an arpeggio, a click a short tick. Where there is no
// AudioContext (headless runs, muted browsers) every call is a silent no-op.

export function createAudio() {
  let context = null;
  let muted = false;

  function ensure() {
    if (context !== null) return context;
    try {
      const Ctor = window.AudioContext ?? window.webkitAudioContext;
      if (!Ctor) return null;
      context = new Ctor();
    } catch {
      return null;
    }
    return context;
  }

  function tone(freq, start, length, type, gain) {
    if (muted) return;
    const ctx = ensure();
    if (ctx === null) return;
    try {
      const osc = ctx.createOscillator();
      const amp = ctx.createGain();
      osc.type = type;
      osc.frequency.value = freq;
      amp.gain.setValueAtTime(gain, ctx.currentTime + start);
      amp.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + start + length);
      osc.connect(amp);
      amp.connect(ctx.destination);
      osc.start(ctx.currentTime + start);
      osc.stop(ctx.currentTime + start + length);
    } catch {
      // Sound is garnish: a failed note never breaks the game.
    }
  }

  return {
    setMuted(value) {
      muted = value;
    },
    isMuted() {
      return muted;
    },
    accept() {
      tone(659, 0, 0.09, 'sine', 0.12);
      tone(880, 0.08, 0.12, 'sine', 0.12);
    },
    reject() {
      tone(110, 0, 0.18, 'triangle', 0.16);
    },
    riot() {
      [523, 659, 784, 1047].forEach((freq, index) => tone(freq, index * 0.07, 0.12, 'sine', 0.12));
    },
    click() {
      tone(440, 0, 0.05, 'sine', 0.08);
    },
    round() {
      tone(392, 0, 0.1, 'sine', 0.1);
      tone(523, 0.1, 0.14, 'sine', 0.1);
    },
  };
}

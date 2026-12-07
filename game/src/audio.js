// WebAudio-only synth sounds: no audio files, created lazily on the first input
// so the page never needs a user gesture before it can draw. A night-warung
// palette: soft clicks, a warm chime, a kettle pour and a little win melody.

export function createAudio() {
  let ctx = null;
  let master = null;

  function ensure() {
    if (ctx) return true;
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return false;
      ctx = new AudioContext();
      master = ctx.createGain();
      master.gain.value = 0.22;
      master.connect(ctx.destination);
      return true;
    } catch {
      return false;
    }
  }

  function tone(freq, when, dur, type, vol, slideTo) {
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime + when);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ctx.currentTime + when + dur);
    gain.gain.setValueAtTime(0, ctx.currentTime + when);
    gain.gain.linearRampToValueAtTime(vol, ctx.currentTime + when + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + when + dur);
    osc.connect(gain);
    gain.connect(master);
    osc.start(ctx.currentTime + when);
    osc.stop(ctx.currentTime + when + dur + 0.05);
  }

  function noise(when, dur, vol, low) {
    if (!ctx) return;
    const len = Math.floor(ctx.sampleRate * dur);
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = low;
    const gain = ctx.createGain();
    gain.gain.value = vol;
    src.connect(filter);
    filter.connect(gain);
    gain.connect(master);
    src.start(ctx.currentTime + when);
  }

  return {
    unlock() {
      if (ensure() && ctx.state === 'suspended') ctx.resume().catch(() => {});
    },
    click() {
      if (!ensure()) return;
      tone(660, 0, 0.07, 'triangle', 0.5, 520);
    },
    hover() {
      if (!ensure()) return;
      tone(880, 0, 0.04, 'sine', 0.12);
    },
    pickup() {
      if (!ensure()) return;
      tone(523, 0, 0.09, 'sine', 0.5);
      tone(784, 0.07, 0.12, 'sine', 0.5);
    },
    light() {
      if (!ensure()) return;
      noise(0, 0.18, 0.35, 3200);
      tone(392, 0.08, 0.25, 'triangle', 0.4, 587);
      tone(587, 0.2, 0.3, 'sine', 0.35);
    },
    pour() {
      if (!ensure()) return;
      noise(0, 0.7, 0.22, 900);
      tone(220, 0.1, 0.5, 'sine', 0.18, 330);
    },
    meow() {
      if (!ensure()) return;
      tone(620, 0, 0.22, 'sine', 0.35, 880);
      tone(880, 0.2, 0.18, 'sine', 0.25, 660);
    },
    chime() {
      if (!ensure()) return;
      tone(523, 0, 0.18, 'sine', 0.4);
      tone(659, 0.12, 0.18, 'sine', 0.4);
      tone(784, 0.24, 0.35, 'sine', 0.4);
    },
    win() {
      if (!ensure()) return;
      const notes = [523, 659, 784, 1047, 784, 1047];
      notes.forEach((n, i) => tone(n, i * 0.16, 0.3, 'triangle', 0.4));
    },
  };
}

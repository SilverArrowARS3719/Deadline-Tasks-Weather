// Synthesised ambience (filtered noise), so there are no audio files. Opt-in only.
let ctx: AudioContext | null = null;
let stopCurrent: (() => void) | null = null;

function noise(c: AudioContext) {
  const buf = c.createBuffer(1, c.sampleRate * 2, c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const src = c.createBufferSource();
  src.buffer = buf;
  src.loop = true;
  return src;
}

type Voice = { type: BiquadFilterType; freq: number; gain: number; wobble?: number };

// What each level sounds like: heat hum → dust hiss → … → roaring wind + rain.
const VOICES: Record<number, Voice[]> = {
  1: [{ type: 'bandpass', freq: 4200, gain: 0.03, wobble: 6 }],
  2: [{ type: 'bandpass', freq: 1800, gain: 0.12, wobble: 0.4 }],
  3: [{ type: 'lowpass', freq: 300, gain: 0.06 }],
  4: [{ type: 'bandpass', freq: 500, gain: 0.25, wobble: 0.3 }],
  5: [{ type: 'highpass', freq: 3000, gain: 0.1 }],
  6: [{ type: 'highpass', freq: 1500, gain: 0.2 }, { type: 'lowpass', freq: 400, gain: 0.12 }],
  7: [{ type: 'highpass', freq: 1500, gain: 0.2 }],
  8: [{ type: 'bandpass', freq: 700, gain: 0.25, wobble: 0.2 }],
  9: [{ type: 'bandpass', freq: 400, gain: 0.35, wobble: 0.5 }, { type: 'highpass', freq: 2000, gain: 0.15 }],
  10: [{ type: 'bandpass', freq: 250, gain: 0.4, wobble: 0.8 }, { type: 'highpass', freq: 2500, gain: 0.1 }],
};

export function playAmbience(level: number | null) {
  stopCurrent?.();
  stopCurrent = null;
  if (level == null) return;
  ctx ??= new AudioContext();
  const c = ctx;
  void c.resume();
  const master = c.createGain();
  master.gain.setValueAtTime(0, c.currentTime);
  master.gain.linearRampToValueAtTime(1, c.currentTime + 1.5);
  master.connect(c.destination);
  const nodes: AudioScheduledSourceNode[] = [];

  for (const v of VOICES[level] ?? []) {
    const src = noise(c);
    const f = c.createBiquadFilter();
    f.type = v.type;
    f.frequency.value = v.freq;
    const g = c.createGain();
    g.gain.value = v.gain;
    if (v.wobble) {
      const lfo = c.createOscillator();
      const depth = c.createGain();
      lfo.frequency.value = v.wobble;
      depth.gain.value = v.freq * 0.5;
      lfo.connect(depth).connect(f.frequency);
      lfo.start();
      nodes.push(lfo);
    }
    src.connect(f).connect(g).connect(master);
    src.start();
    nodes.push(src);
  }

  // Thunder rumbles for storms.
  let timer = 0;
  if (level === 7 || level === 10) {
    const rumble = () => {
      const src = noise(c);
      const f = c.createBiquadFilter();
      f.type = 'lowpass';
      f.frequency.value = 120;
      const g = c.createGain();
      const t = c.currentTime;
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(0.9, t + 0.08);
      g.gain.exponentialRampToValueAtTime(0.001, t + 2.5);
      src.connect(f).connect(g).connect(master);
      src.start();
      src.stop(t + 2.6);
      timer = window.setTimeout(rumble, (level === 10 ? 3200 : 5000) + Math.random() * 1500);
    };
    timer = window.setTimeout(rumble, 2900);
  }

  stopCurrent = () => {
    clearTimeout(timer);
    master.gain.cancelScheduledValues(c.currentTime);
    master.gain.setValueAtTime(master.gain.value, c.currentTime);
    master.gain.linearRampToValueAtTime(0, c.currentTime + 0.4);
    setTimeout(() => {
      nodes.forEach((n) => n.stop());
      master.disconnect();
    }, 450);
  };
}

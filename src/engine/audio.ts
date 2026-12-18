/**
 * Tiny synthesized sound kit (WebAudio). No files needed.
 * If real sounds are added later, drop them in public/assets/sfx/<name>.mp3 and
 * swap the body of sfx() to play them.
 */
let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let ambient: { stop: () => void } | null = null;

function ac() {
  if (!ctx) {
    const AC = window.AudioContext || (window as any).webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.35;
    master.connect(ctx.destination);
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function muted() { return localStorage.getItem('ic2.muted') === '1'; }

function tone(freq: number, dur: number, type: OscillatorType = 'square', vol = 0.3, slideTo?: number, delay = 0) {
  const c = ac(); if (!c || !master) return;
  const t = c.currentTime + delay;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g).connect(master);
  o.start(t); o.stop(t + dur + 0.02);
}

function noise(dur: number, vol = 0.3, filter = 1200, delay = 0) {
  const c = ac(); if (!c || !master) return;
  const t = c.currentTime + delay;
  const buf = c.createBuffer(1, Math.ceil(c.sampleRate * dur), c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
  const src = c.createBufferSource();
  src.buffer = buf;
  const f = c.createBiquadFilter();
  f.type = 'lowpass'; f.frequency.value = filter;
  const g = c.createGain(); g.gain.value = vol;
  src.connect(f).connect(g).connect(master);
  src.start(t);
}

export type Sfx = 'click' | 'hit' | 'crit' | 'weak' | 'miss' | 'faint' | 'throw' | 'shake' | 'caught' | 'escape'
  | 'levelup' | 'pickup' | 'quest' | 'alert' | 'heal' | 'step' | 'open' | 'buy' | 'encounter' | 'win' | 'lose';

export function sfx(name: Sfx) {
  if (muted()) return;
  switch (name) {
    case 'click': tone(660, 0.05, 'square', 0.12); break;
    case 'open': tone(440, 0.06, 'triangle', 0.15); tone(660, 0.08, 'triangle', 0.12, undefined, 0.05); break;
    case 'hit': noise(0.12, 0.45, 900); tone(180, 0.1, 'sawtooth', 0.2, 80); break;
    case 'crit': noise(0.2, 0.6, 1600); tone(220, 0.18, 'sawtooth', 0.3, 60); break;
    case 'weak': noise(0.08, 0.25, 500); break;
    case 'miss': tone(500, 0.12, 'sine', 0.15, 900); break;
    case 'faint': tone(300, 0.6, 'sawtooth', 0.25, 50); noise(0.4, 0.2, 400, 0.1); break;
    case 'throw': tone(300, 0.25, 'triangle', 0.2, 900); break;
    case 'shake': tone(220, 0.06, 'square', 0.15); tone(180, 0.06, 'square', 0.12, undefined, 0.07); break;
    case 'caught': [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.14, 'square', 0.18, undefined, i * 0.09)); break;
    case 'escape': tone(400, 0.2, 'sawtooth', 0.2, 120); break;
    case 'levelup': [392, 523, 659, 784].forEach((f, i) => tone(f, 0.12, 'triangle', 0.22, undefined, i * 0.07)); break;
    case 'pickup': tone(880, 0.07, 'square', 0.14); tone(1320, 0.09, 'square', 0.12, undefined, 0.06); break;
    case 'quest': tone(587, 0.1, 'triangle', 0.2); tone(880, 0.16, 'triangle', 0.2, undefined, 0.08); break;
    case 'alert': tone(990, 0.08, 'square', 0.18); tone(990, 0.08, 'square', 0.18, undefined, 0.11); break;
    case 'heal': [523, 784, 1046].forEach((f, i) => tone(f, 0.18, 'sine', 0.18, undefined, i * 0.08)); break;
    case 'step': noise(0.03, 0.05, 300); break;
    case 'buy': tone(1046, 0.06, 'square', 0.12); tone(1318, 0.1, 'square', 0.12, undefined, 0.05); break;
    case 'encounter': noise(0.3, 0.25, 2000); [220, 277, 330, 440].forEach((f, i) => tone(f, 0.1, 'sawtooth', 0.15, undefined, i * 0.06)); break;
    case 'win': [523, 659, 784, 1046, 784, 1046].forEach((f, i) => tone(f, 0.14, 'square', 0.16, undefined, i * 0.1)); break;
    case 'lose': [392, 330, 262, 196].forEach((f, i) => tone(f, 0.22, 'triangle', 0.2, undefined, i * 0.16)); break;
  }
}

/** Low drone + occasional metal clank, per zone mood. */
export function setAmbient(mood: 'town' | 'wild' | 'battle' | null) {
  ambient?.stop();
  ambient = null;
  if (!mood || muted()) return;
  const c = ac(); if (!c || !master) return;
  const g = c.createGain();
  g.gain.value = 0;
  g.gain.linearRampToValueAtTime(mood === 'battle' ? 0.07 : 0.05, c.currentTime + 2);
  g.connect(master);
  const base = mood === 'town' ? 55 : mood === 'wild' ? 49 : 65;
  const oscs = [base, base * 1.5, base * 2.01].map((f, i) => {
    const o = c.createOscillator();
    o.type = i === 0 ? 'sawtooth' : 'sine';
    o.frequency.value = f;
    const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 300;
    o.connect(lp).connect(g);
    o.start();
    return o;
  });
  const timer = window.setInterval(() => {
    if (Math.random() < 0.5) tone(mood === 'battle' ? 110 : 80 + Math.random() * 60, 0.25, 'triangle', 0.05);
  }, mood === 'battle' ? 900 : 2600);
  ambient = {
    stop: () => {
      clearInterval(timer);
      const t = c.currentTime;
      g.gain.cancelScheduledValues(t);
      g.gain.setValueAtTime(g.gain.value, t);
      g.gain.linearRampToValueAtTime(0, t + 0.6);
      oscs.forEach(o => o.stop(t + 0.7));
    },
  };
}

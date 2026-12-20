/**
 * Sound kit: ZzFX-generated effects and a small generative music bed per area. No files needed.
 */
import { ZZFX } from 'zzfx';

let ctx: AudioContext | null = null;
let master: GainNode | null = null;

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
  | 'levelup' | 'pickup' | 'quest' | 'alert' | 'heal' | 'step' | 'open' | 'buy' | 'encounter' | 'win' | 'lose'
  | 'atk_fire' | 'atk_water' | 'atk_lightning' | 'atk_ice' | 'atk_earth' | 'atk_bio' | 'atk_steel' | 'atk_mental' | 'atk_physical'
  | 'charge' | 'door';

/**
 * ZzFX sound recipes (https://github.com/KilledByAPixel/ZzFX, MIT). Each is a parameter list:
 * volume, randomness, frequency, attack, sustain, release, shape, shapeCurve, slide, deltaSlide,
 * pitchJump, pitchJumpTime, repeatTime, noise, modulation, bitCrush, delay, sustainVolume, decay, tremolo
 */
const R: Partial<Record<Sfx, (number | undefined)[]>> = {
  click:      [.5, 0, 1200, , .008, .02, 1, 0, , , , , , , , , , .5],
  open:       [.6, 0, 520, , .03, .08, 1, , , , 260, .03],
  door:       [.9, .1, 90, .02, .08, .25, 4, 1.5, , , , , , 1.2, , .3, , .6],
  step:       [.22, .3, 70, , .01, .035, 4, , , , , , , 3],
  pickup:     [1, 0, 1400, , .04, .15, 1, 1.5, , , 600, .05],
  buy:        [1, 0, 1675, , .06, .24, 1, 1.82, , , 837, .06],
  quest:      [1, 0, 660, .02, .15, .35, 1, 1, , , 330, .1, , , , , , .7],
  alert:      [1, 0, 880, , .05, .1, 1, , , , , , .06],
  heal:       [1, 0, 760, .05, .22, .4, 0, 1, 3, , 300, .1, , , , , , .6],
  encounter:  [1.2, 0, 180, .02, .25, .45, 2, 1, , , 90, .1, .06, , , .2, , .6],
  hit:        [1.2, .1, 150, , .04, .18, 4, 2.4, -6, , , , , 1.5, , .3, , .6, .05],
  crit:       [1.7, .1, 90, .01, .06, .4, 4, 3, -5, , , , , 2, , .5, .1, .6, .1],
  weak:       [.6, .1, 300, , .02, .1, 4, 1, -2, , , , , 1, , , , .5],
  miss:       [.7, .05, 600, .02, .05, .18, 0, 1.5, 12],
  faint:      [1.6, 0, 333, .01, 0, .9, 4, 1.9, , , , , , .5, , .6],
  throw:      [.8, 0, 380, .02, .05, .22, 0, 1, 15],
  shake:      [.7, 0, 160, , .02, .06, 2, 1.5, , , , , , , , , , .6],
  caught:     [1.1, 0, 1675, , .06, .3, 1, 1.82, , , 837, .06, , , , , .05],
  escape:     [1, 0, 320, .02, .1, .22, 2, 2, -8],
  levelup:    [1.2, 0, 563, .02, .3, .45, 1, 1.5, , , 280, .08, .06, , , , , .8],
  charge:     [.8, 0, 200, .15, .2, .3, 0, 1, 6, , , , , , 3],
  atk_fire:      [1.5, .1, 120, .03, .2, .4, 4, 2, , , , , , 1.8, , .2, .1, .6, .1],
  atk_water:     [1.1, .1, 420, .05, .2, .3, 0, 1, -3, , , , , .6, 5, , .05],
  atk_lightning: [1.3, .2, 900, , .08, .28, 4, 2, , , , , .03, 2.5, , .4],
  atk_ice:       [1, 0, 1800, , .05, .3, 1, 2, , , 500, .03, .04],
  atk_earth:     [1.7, .1, 60, .02, .15, .45, 4, 3, -1, , , , , 1.5, , .6, , .7, .2],
  atk_bio:       [.9, .2, 300, .05, .15, .3, 0, 1, , , , , .08, .5, 8],
  atk_steel:     [1.3, 0, 220, , .03, .3, 2, 2, , , , , , , , .2, .05, .6],
  atk_mental:    [.9, 0, 500, .1, .3, .4, 0, 1, , , -200, .1, , , 12],
  atk_physical:  [.8, .05, 500, .02, .04, .14, 0, 1.4, 10],
};
// three pre-built variants per sound so repeats don't sound identical
const built = new Map<Sfx, AudioBuffer[]>();
function buffers(name: Sfx): AudioBuffer[] | null {
  const c = ac(); const r = R[name];
  if (!c || !r) return null;
  let list = built.get(name);
  if (!list) {
    list = [0, 1, 2].map(() => {
      const data = ZZFX.buildSamples(...(r as number[]));
      const b = c.createBuffer(1, data.length, ZZFX.sampleRate);
      b.getChannelData(0).set(data);
      return b;
    });
    built.set(name, list);
  }
  return list;
}
function playZ(name: Sfx, vol = 1, delay = 0) {
  const c = ac(); const list = buffers(name);
  if (!c || !master || !list) return false;
  const src = c.createBufferSource();
  src.buffer = list[(Math.random() * list.length) | 0];
  const g = c.createGain(); g.gain.value = vol;
  src.connect(g).connect(master);
  src.start(c.currentTime + delay);
  return true;
}

export function sfx(name: Sfx) {
  if (muted()) return;
  switch (name) {
    case 'win': [523, 659, 784, 1046, 784, 1046].forEach((f, i) => tone(f, 0.16, 'triangle', 0.2, undefined, i * 0.1)); playZ('caught', .5, .55); return;
    case 'lose': [392, 330, 262, 196].forEach((f, i) => tone(f, 0.26, 'triangle', 0.2, undefined, i * 0.18)); return;
    case 'faint': playZ('faint'); playZ('hit', .6, .05); return;
    default: playZ(name);
  }
}
/** sound for a move of the given type */
export function sfxMove(type: string) {
  sfx((`atk_${type}` in R ? `atk_${type}` : 'atk_physical') as Sfx);
}

// ---------------------------------------------------------------- music
// A small generative score: pad chords, a plucked arpeggio and bass in A minor.
// Each mood has its own tempo, chords and density; battle adds drums.
type Mood = 'town' | 'wild' | 'battle';
const MUSIC: Record<Mood, { bpm: number; chords: number[][]; arp: number; bass: 'beat' | 'eighth' | 'bar'; drums: boolean; vol: number }> = {
  //            chords as semitones above A2 (MIDI 45)
  town:   { bpm: 78, chords: [[0, 3, 7], [-4, 0, 3], [3, 7, 10], [-2, 2, 5]], arp: 0.55, bass: 'beat', drums: false, vol: 0.5 },
  wild:   { bpm: 68, chords: [[0, 3, 7], [-5, -2, 2], [-4, 0, 3], [-5, -1, 2]], arp: 0.3, bass: 'bar', drums: false, vol: 0.45 },
  battle: { bpm: 132, chords: [[0, 3, 7], [0, 3, 7], [-4, 0, 3], [-2, 2, 5]], arp: 0.8, bass: 'eighth', drums: true, vol: 0.55 },
};
const hz = (semi: number) => 110 * Math.pow(2, semi / 12);
let music: { stop: () => void; mood: Mood } | null = null;

function startMusic(mood: Mood) {
  const c = ac(); if (!c || !master) return null;
  const M = MUSIC[mood];
  const bus = c.createGain();
  bus.gain.value = 0;
  bus.gain.linearRampToValueAtTime(0.22 * M.vol, c.currentTime + 2.5);
  const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = mood === 'battle' ? 2600 : 1600;
  bus.connect(lp).connect(master);
  const beat = 60 / M.bpm;
  let step = 0;                      // eighth notes
  let next = c.currentTime + 0.1;
  const note = (f: number, t: number, dur: number, type: OscillatorType, vol: number, attack = 0.005) => {
    const o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(bus); o.start(t); o.stop(t + dur + 0.05);
  };
  const drum = (t: number, kind: 'kick' | 'hat' | 'snare') => {
    if (kind === 'kick') { const o = c.createOscillator(), g = c.createGain(); o.frequency.setValueAtTime(120, t); o.frequency.exponentialRampToValueAtTime(40, t + 0.15); g.gain.setValueAtTime(0.9, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.2); o.connect(g).connect(bus); o.start(t); o.stop(t + 0.25); return; }
    const len = kind === 'hat' ? 0.04 : 0.14;
    const b = c.createBuffer(1, Math.ceil(c.sampleRate * len), c.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
    const src = c.createBufferSource(); src.buffer = b;
    const f = c.createBiquadFilter(); f.type = kind === 'hat' ? 'highpass' : 'bandpass'; f.frequency.value = kind === 'hat' ? 7000 : 1800;
    const g = c.createGain(); g.gain.value = kind === 'hat' ? 0.25 : 0.45;
    src.connect(f).connect(g).connect(bus); src.start(t);
  };
  const tick = () => {
    while (next < c.currentTime + 0.25) {
      const t = next, bar = Math.floor(step / 8), inBar = step % 8;
      const ch = M.chords[bar % M.chords.length];
      if (inBar === 0) for (const n of ch) { note(hz(n + 12), t, beat * 4.2, 'sawtooth', 0.05, beat * 0.8); note(hz(n + 12) * 1.004, t, beat * 4.2, 'triangle', 0.05, beat * 0.8); }
      if (M.bass === 'eighth' || (M.bass === 'beat' && inBar % 2 === 0) || (M.bass === 'bar' && inBar === 0)) note(hz(ch[0] - 12), t, M.bass === 'bar' ? beat * 3 : beat * 0.45, 'triangle', 0.32);
      if (Math.random() < M.arp && (mood === 'battle' || inBar % 2 === 0 || Math.random() < 0.4)) {
        const n = ch[(step * 7 + bar) % ch.length] + 24 + (Math.random() < 0.2 ? 12 : 0);
        note(hz(n), t, beat * 0.9, 'triangle', 0.07);
      }
      if (M.drums) {
        if (inBar % 4 === 0) drum(t, 'kick');
        if (inBar % 4 === 2) drum(t, 'snare');
        drum(t, 'hat');
      } else if (mood === 'town' && inBar === 6 && Math.random() < 0.25) {
        note(80 + Math.random() * 40, t, 0.3, 'square', 0.03);   // a distant forge clank
      }
      next += beat / 2; step++;
    }
  };
  const timer = window.setInterval(tick, 60);
  tick();
  return {
    mood,
    stop: () => {
      clearInterval(timer);
      const t = c.currentTime;
      bus.gain.cancelScheduledValues(t);
      bus.gain.setValueAtTime(bus.gain.value, t);
      bus.gain.linearRampToValueAtTime(0, t + 0.8);
      setTimeout(() => bus.disconnect(), 1200);
    },
  };
}

/** Background music for the current situation (keeps playing if the mood didn't change). */
export function setAmbient(mood: Mood | null) {
  if (music && music.mood === mood && !muted()) return;
  music?.stop();
  music = null;
  if (!mood || muted()) return;
  music = startMusic(mood);
}

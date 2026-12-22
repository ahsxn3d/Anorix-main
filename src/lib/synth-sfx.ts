/**
 * Anorix sound system: pure Web Audio API synthesis (zero AI audio files, zero ElevenLabs).
 * Clean, crisp, glassy tactile UI sounds that unlock synchronously inside "Continue with sound"
 * and persist across route navigations & reloads via both sessionStorage and localStorage.
 */
import { noriAudioContext, unlockNoriAudio } from '@/components/orb/audio';

export const SOUND_STORE_KEY = 'nori:sound';
export const SOUND_PERSIST_KEY = 'anorix:sound';
export const SOUND_CHOICE_EVENT = 'ah:sound-choice';

export type SynthName =
  | 'hover'
  | 'card-hover'
  | 'click'
  | 'menu-open'
  | 'menu-close'
  | 'page-transition'
  | 'toggle-on'
  | 'toggle-off'
  | 'copy'
  | 'reveal'
  | 'step-pop'
  | 'welcome';

export const SYNTH_NAMES: ReadonlySet<string> = new Set<SynthName>([
  'hover',
  'card-hover',
  'click',
  'menu-open',
  'menu-close',
  'page-transition',
  'toggle-on',
  'toggle-off',
  'copy',
  'reveal',
  'step-pop',
  'welcome',
]);

let runtimeSoundState: 'on' | 'off' | null = null;

// ---------- choice ----------
export function getSiteSound(): 'on' | 'off' | null {
  if (runtimeSoundState) return runtimeSoundState;
  if (typeof window === 'undefined') return null;
  try {
    const s = sessionStorage.getItem(SOUND_STORE_KEY);
    if (s === 'on' || s === 'off') { runtimeSoundState = s; return s; }
    const l = localStorage.getItem(SOUND_PERSIST_KEY);
    if (l === 'on' || l === 'off') { runtimeSoundState = l; return l; }
  } catch { /* storage blocked */ }
  return null;
}

export function unlockSiteAudio(): AudioContext | null {
  unlockNoriAudio();
  const ctx = noriAudioContext();
  if (ctx && ctx.state === 'suspended') {
    void ctx.resume().catch(() => {});
  }
  return ctx;
}

export function setSiteSound(on: boolean) {
  runtimeSoundState = on ? 'on' : 'off';
  try {
    sessionStorage.setItem(SOUND_STORE_KEY, on ? 'on' : 'off');
    localStorage.setItem(SOUND_PERSIST_KEY, on ? 'on' : 'off');
  } catch { /* storage blocked */ }
  if (on) {
    unlockSiteAudio();
  } else {
    stopWindBed(0.25);
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(SOUND_CHOICE_EVENT, { detail: { on } }));
  }
}

export function toggleSiteSound(): boolean {
  const on = getSiteSound() !== 'on';
  setSiteSound(on);
  return on;
}

// ---------- engine ----------
interface Engine { ctx: AudioContext; out: GainNode; noise: AudioBuffer }
let engine: Engine | null = null;
let engineCtx: AudioContext | null = null;

function noiseBuffer(ctx: AudioContext): AudioBuffer {
  const len = ctx.sampleRate * 2;
  const b = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = b.getChannelData(0);
  let b0 = 0, b1 = 0, b2 = 0;
  for (let i = 0; i < len; i++) {
    const w = Math.random() * 2 - 1;
    b0 = 0.99765 * b0 + w * 0.099046;
    b1 = 0.963 * b1 + w * 0.2965164;
    b2 = 0.57 * b2 + w * 1.0526913;
    d[i] = (b0 + b1 + b2 + w * 0.1848) * 0.22;
  }
  const f = Math.floor(ctx.sampleRate * 0.04);
  for (let i = 0; i < f; i++) {
    const a = i / f;
    d[len - f + i] = d[len - f + i] * (1 - a) + d[i] * a;
  }
  return b;
}

function getOrBuildEngine(ctx: AudioContext): Engine {
  if (!engine || engineCtx !== ctx) {
    const out = ctx.createGain();
    out.gain.value = 0.95;
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -16;
    comp.knee.value = 20;
    comp.ratio.value = 3;
    comp.attack.value = 0.003;
    comp.release.value = 0.14;
    out.connect(comp);
    comp.connect(ctx.destination);
    engine = { ctx, out, noise: noiseBuffer(ctx) };
    engineCtx = ctx;
  }
  return engine;
}

function tone(
  e: Engine,
  freq: number,
  at: number,
  dur: number,
  peak: number,
  type: OscillatorType = 'sine',
  opts: { to?: number; pan?: number; lp?: number; attack?: number } = {}
) {
  const { ctx, out } = e;
  const o = ctx.createOscillator();
  o.type = type;
  o.frequency.setValueAtTime(freq, at);
  if (opts.to) o.frequency.exponentialRampToValueAtTime(opts.to, at + dur);
  const g = ctx.createGain();
  const a = opts.attack ?? 0.003;
  g.gain.setValueAtTime(0.0001, at);
  g.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), at + a);
  g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
  let tail: AudioNode = g;
  o.connect(g);
  if (opts.lp) {
    const f = ctx.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = opts.lp;
    f.Q.value = 0.6;
    tail.connect(f);
    tail = f;
  }
  if (opts.pan && typeof ctx.createStereoPanner === 'function') {
    const p = ctx.createStereoPanner();
    p.pan.value = opts.pan;
    tail.connect(p);
    tail = p;
  }
  tail.connect(out);
  o.start(at);
  o.stop(at + dur + 0.04);
}

function puff(
  e: Engine,
  at: number,
  dur: number,
  peak: number,
  filter: BiquadFilterType,
  f0: number,
  f1: number,
  q = 0.9,
  pan = 0
) {
  const { ctx, out, noise } = e;
  const s = ctx.createBufferSource();
  s.buffer = noise;
  s.loop = true;
  const f = ctx.createBiquadFilter();
  f.type = filter;
  f.Q.value = q;
  f.frequency.setValueAtTime(f0, at);
  f.frequency.exponentialRampToValueAtTime(f1, at + dur);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, at);
  g.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), at + dur * 0.3);
  g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
  s.connect(f);
  f.connect(g);
  let tail: AudioNode = g;
  if (pan && typeof ctx.createStereoPanner === 'function') {
    const p = ctx.createStereoPanner();
    p.pan.value = pan;
    g.connect(p);
    tail = p;
  }
  tail.connect(out);
  s.start(at, Math.random() * 1.2, dur + 0.05);
  s.stop(at + dur + 0.06);
}

function renderSynth(e: Engine, name: SynthName) {
  const t = e.ctx.currentTime + 0.004;
  switch (name) {
    case 'hover': // crisp glassy micro-tick
      puff(e, t, 0.026, 0.042, 'highpass', 3200, 5200, 0.8);
      tone(e, 1980, t, 0.048, 0.048, 'sine', { to: 2320, lp: 5800, attack: 0.002 });
      break;
    case 'card-hover': // warm glass hover tick
      puff(e, t, 0.036, 0.034, 'bandpass', 1600, 1200, 0.85);
      tone(e, 1320, t, 0.065, 0.042, 'sine', { to: 1520, lp: 4600, attack: 0.003 });
      break;
    case 'click': // unmistakable crisp mechanical-glass tap
      tone(e, 240, t, 0.085, 0.14, 'sine', { to: 105, lp: 1600, attack: 0.002 });
      puff(e, t, 0.022, 0.06, 'bandpass', 2600, 1700, 1.1);
      tone(e, 1680, t + 0.008, 0.13, 0.052, 'triangle', { lp: 5400, attack: 0.002 });
      break;
    case 'menu-open': // smooth rising silk whoosh + crystalline two-note chime
      puff(e, t, 0.34, 0.11, 'bandpass', 420, 2200, 0.7);
      tone(e, 587.33, t + 0.04, 0.28, 0.085, 'sine', { lp: 5200 });
      tone(e, 880, t + 0.12, 0.36, 0.075, 'sine', { lp: 5400 });
      break;
    case 'menu-close': // smooth falling whoosh + descending chime
      puff(e, t, 0.28, 0.09, 'bandpass', 1900, 360, 0.7);
      tone(e, 880, t + 0.01, 0.22, 0.07, 'sine', { lp: 5200 });
      tone(e, 587.33, t + 0.09, 0.28, 0.068, 'sine', { lp: 5200 });
      break;
    case 'page-transition':
      puff(e, t, 0.34, 0.07, 'bandpass', 520, 1500, 0.65);
      tone(e, 740, t + 0.03, 0.22, 0.04, 'sine', { to: 988, lp: 4600 });
      break;
    case 'toggle-on':
      tone(e, 784, t, 0.16, 0.08, 'sine', { lp: 5200 });
      tone(e, 1175, t + 0.06, 0.22, 0.075, 'sine', { lp: 5400 });
      break;
    case 'toggle-off':
      tone(e, 1175, t, 0.14, 0.07, 'sine', { lp: 5200 });
      tone(e, 784, t + 0.06, 0.2, 0.068, 'sine', { lp: 5200 });
      break;
    case 'copy':
      tone(e, 1175, t, 0.11, 0.07, 'sine', { lp: 5400 });
      tone(e, 1760, t + 0.055, 0.18, 0.065, 'sine', { lp: 5600 });
      break;
    case 'reveal':
      tone(e, 660, t, 0.22, 0.06, 'sine', { to: 880, lp: 4400 });
      break;
    case 'step-pop': // tactile bubble/marimba pop for /about Process 01-05 nodes
      tone(e, 380, t, 0.095, 0.13, 'sine', { to: 760, lp: 3800, attack: 0.002 });
      tone(e, 1140, t + 0.015, 0.16, 0.065, 'triangle', { lp: 5200, attack: 0.003 });
      puff(e, t, 0.025, 0.04, 'bandpass', 1800, 2600, 1.0);
      break;
    case 'welcome': // crisp 3-note crystalline confirmation on "Continue with sound"
      tone(e, 523.25, t, 0.28, 0.085, 'sine', { lp: 5200 });
      tone(e, 659.25, t + 0.075, 0.32, 0.08, 'sine', { lp: 5400 });
      tone(e, 783.99, t + 0.15, 0.42, 0.085, 'sine', { lp: 5800 });
      break;
  }
}

// ---------- UI sounds ----------
export function playSynth(name: SynthName) {
  const ctx = noriAudioContext();
  if (!ctx) return;
  if (ctx.state === 'running') {
    renderSynth(getOrBuildEngine(ctx), name);
    return;
  }
  if (ctx.state === 'suspended') {
    void ctx.resume().then(() => {
      if (ctx.state === 'running') {
        renderSynth(getOrBuildEngine(ctx), name);
      }
    }).catch(() => {});
  }
}

// ---------- Intro letter chimes ----------
const SCALE = [523.25, 587.33, 659.25, 783.99, 880, 1046.5];
export function playLetterChime(index: number, dir: 'in' | 'out' = 'in') {
  const ctx = noriAudioContext();
  if (!ctx || ctx.state !== 'running') return;
  const e = getOrBuildEngine(ctx);
  const f = SCALE[index % SCALE.length];
  const t = e.ctx.currentTime + 0.005;
  tone(e, dir === 'in' ? f : f * 0.9, t, 0.26, 0.055, 'sine', { lp: 5200 });
}

// ---------- ambient wind bed (kept as safe no-op stubs for backwards compatibility) ----------
export function startWindBed(_fadeIn = 1.6, _level = 0.03) { /* wind removed */ }
export function stopWindBed(_fadeOut = 2.4) { /* wind removed */ }
export function windBedActive() { return false; }

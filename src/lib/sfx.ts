/**
 * Anorix UI SFX router. Pure Web Audio synthesis via synth-sfx.ts for all UI interactions.
 */
import { SYNTH_NAMES, getSiteSound, playSynth, type SynthName } from './synth-sfx';

export type Sfx =
  | 'hover'
  | 'click'
  | 'toggle-on'
  | 'toggle-off'
  | 'menu-open'
  | 'menu-close'
  | 'send-collapse'
  | 'send-launch'
  | 'send-orbit'
  | 'send-tick'
  | 'send-error'
  | 'page-transition'
  | 'card-hover'
  | 'copy'
  | 'reveal'
  | 'step-pop'
  | 'welcome'
  | 'nex-accessory'
  | 'nex-sip'
  | 'nex-appear';

const GAP: Partial<Record<Sfx, number>> = {
  hover: 90,
  'card-hover': 140,
  click: 45,
  'step-pop': 90,
  'page-transition': 320,
};
const VOL: Partial<Record<Sfx, number>> = { hover: 0.7, 'card-hover': 0.75 };
const pool = new Map<Sfx, HTMLAudioElement>();
const last = new Map<Sfx, number>();

declare global {
  interface Window {
    __anorixSfxDebug?: { enabled: boolean; count: number; last: string | null; history: string[] };
  }
}

export function sfxEnabled(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
    const site = getSiteSound();
    if (site === 'off') return false;
    if (site === 'on') return true;
    const voice = localStorage.getItem('nori:voice');
    return voice === '1';
  } catch {
    return false;
  }
}

/** Play a sound; `force` skips the on/off check (used for toggle/welcome confirmation). */
export function sfx(name: Sfx, force = false) {
  if (typeof window === 'undefined') return;
  const enabled = force || sfxEnabled();
  if (!enabled) return;
  const now = performance.now();
  if (!force && now - (last.get(name) || -1e9) < (GAP[name] ?? 70)) return;
  last.set(name, now);

  // Record lightweight debug telemetry for verification
  const dbg = window.__anorixSfxDebug || { enabled: true, count: 0, last: null, history: [] };
  dbg.enabled = true;
  dbg.count += 1;
  dbg.last = name;
  dbg.history = [...dbg.history.slice(-19), name];
  window.__anorixSfxDebug = dbg;

  if (SYNTH_NAMES.has(name)) {
    playSynth(name as SynthName);
    return;
  }
  let a = pool.get(name);
  if (!a) {
    a = new Audio(`/sfx/${name}.mp3`);
    a.preload = 'auto';
    pool.set(name, a);
  }
  const el = a.paused ? a : (a.cloneNode() as HTMLAudioElement);
  el.volume = VOL[name] ?? 1;
  el.currentTime = 0;
  void el.play().catch(() => {});
}

/** Nex's look: shared by the roaming buddy and the /nori playground (localStorage when applied site-wide). */
export type NoriMode = 'guide' | 'follow' | 'stay';
export type NoriTint = 'ink' | 'clear' | 'smoke' | 'pearl' | 'coral' | 'aurora' | 'mercury';
export type NoriPreset = 'core' | 'pearl' | 'amber' | 'ivory' | 'aqua' | 'sapphire';
export type NoriLook = { glow: string; tint: NoriTint; size: number; speed: number; mode: NoriMode; preset: NoriPreset };

/** Orb gradient presets. c = [highlight, mid, shadow/rim]; null = the hero orb's own shader look.
 *  sheen = extra specular / edge shine, iri = soft iridescent highlights. glow tints Nex's halo. */
export type Palette = { id: NoriPreset; name: string; c: [string, string, string] | null; sheen: number; iri: number; glow: string; darkFace: boolean };
export const PRESETS: Palette[] = [
  { id: 'core', name: 'Core', c: null, sheen: 0, iri: 0, glow: '#ff6b4c', darkFace: false },
  { id: 'pearl', name: 'Pearl', c: ['#ffffff', '#ece8f1', '#b9bccb'], sheen: 1.1, iri: 0.5, glow: '#e9e4ff', darkFace: true },
  { id: 'amber', name: 'Amber', c: ['#fffde2', '#ffb08a', '#f0623f'], sheen: 0.5, iri: 0, glow: '#ff6b4c', darkFace: true },
  { id: 'ivory', name: 'Ivory', c: ['#fffdf6', '#f2e4c8', '#c9ae86'], sheen: 0.7, iri: 0.05, glow: '#ffd9a0', darkFace: true },
  { id: 'aqua', name: 'Aqua', c: ['#f0fffd', '#7fe3d8', '#13848f'], sheen: 0.8, iri: 0.2, glow: '#7cf2c4', darkFace: true },
  { id: 'sapphire', name: 'Sapphire', c: ['#cfe0ff', '#2f5bd3', '#0b1a52'], sheen: 1, iri: 0.15, glow: '#6aa8ff', darkFace: false },
];
/** old saved ids map onto the new set */
const LEGACY: Record<string, NoriPreset> = { original: 'core', ember: 'amber', copper: 'amber', graphite: 'sapphire', sky: 'aqua' };
export const presetOf = (id?: string | null) => PRESETS.find((p) => p.id === (id && LEGACY[id] ? LEGACY[id] : id)) || PRESETS[2];
/** small CSS swatch for a preset (a lit sphere: highlight top-left falling to the rim colour) */
export const swatchBg = (p: Palette) => p.c
  ? `radial-gradient(circle at 34% 28%, ${p.c[0]} 0%, ${p.c[1]} 48%, ${p.c[2]} 100%)`
  : 'radial-gradient(circle at 34% 28%, #fffde2 0%, #2f5fd0 26%, #172a6e 62%, #44c5ab 82%, #ff6b4c 100%)';

export const DEFAULT_LOOK: NoriLook = { glow: '#ff6b4c', tint: 'ink', size: 1, speed: 1, mode: 'guide', preset: 'core' }; // default: the hero orb's own blue gradient
export const GLOWS = ['#ff6b4c', '#ffb44c', '#7cf2c4', '#6aa8ff', '#b78cff', '#ff6fb5'];
export const LOOK_EVENT = 'nori:look';

/** Legacy glass tints (old NexSphere body, no longer rendered). Kept for saved looks; the orb uses PRESETS. */
export const SKINS: { tint: NoriTint; glow: string; name: string; quip: string }[] = [
  { tint: 'ink', glow: '#ff6b4c', name: 'Ink glass', quip: 'Classic me.' },
  { tint: 'pearl', glow: '#ffb44c', name: 'Pearl', quip: 'Pearl. Very fancy.' },
  { tint: 'coral', glow: '#ff6fb5', name: 'Coral liquid', quip: 'Coral. Freshly poured.' },
];
const KEY = 'nori:look';

export function loadLook(): NoriLook {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) { const l = { ...DEFAULT_LOOK, ...JSON.parse(raw) } as NoriLook; return { ...l, preset: presetOf(l.preset).id }; }
  } catch { /* */ }
  return { ...DEFAULT_LOOK };
}
export function saveLook(look: NoriLook | null) {
  try {
    if (look) localStorage.setItem(KEY, JSON.stringify(look)); else localStorage.removeItem(KEY);
  } catch { /* */ }
  window.dispatchEvent(new CustomEvent(LOOK_EVENT));
}
export function hasSavedLook() { try { return !!localStorage.getItem(KEY); } catch { return false; } }

const rgb = (hex: string) => {
  const h = hex.replace('#', '');
  const n = parseInt(h.length === 3 ? h.split('').map((c) => c + c).join('') : h, 16);
  return `${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}`;
};
/** CSS variables for a look, applied on the element that wraps a NoriBody. */
export function lookVars(look: NoriLook): Record<string, string> {
  return { '--glow': look.glow, '--glow-rgb': rgb(/^#[0-9a-f]{3,6}$/i.test(look.glow) ? look.glow : DEFAULT_LOOK.glow) };
}

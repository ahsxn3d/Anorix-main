/**
 * Per-route Nex placement.
 * Default keeps his current dock (or roam, when a page has no [data-nori-dock]).
 * Space-tight pages can opt into a compact corner; add a row to NEX_PLACE_ROUTES.
 */
export type NexPlaceId = 'default' | 'compact-corner' | 'page-clear' | 'book-clear';

export type NexPlacement = {
  id: NexPlaceId;
  /** Dock slot in CSS pixels. Omitted = leave the page's existing [data-nori-dock] CSS alone. */
  dock?: { width: number; height: number; right: number; bottom: number };
  /**
   * default — current speech placement.
   * quiet — no idle/hover bubble (click and the menu still work).
   * off-content — keep the bubble off `avoid` (and prefer left/up when docked).
   */
  bubble?: 'default' | 'quiet' | 'off-content';
  /** Selector whose box the bubble should avoid (used with quiet / off-content). */
  avoid?: string;
};

export const NEX_PLACE_PRESETS: Record<NexPlaceId, NexPlacement> = {
  default: { id: 'default', bubble: 'default' },
  'compact-corner': {
    id: 'compact-corner',
    dock: { width: 48, height: 48, right: 14, bottom: 16 },
    bubble: 'quiet',
    avoid: '.cd-inbox-composer',
  },
  'page-clear': {
    id: 'page-clear',
    bubble: 'off-content',
    avoid: '.ty-actions',
  },
  'book-clear': {
    id: 'book-clear',
    dock: { width: 72, height: 72, right: 16, bottom: 28 },
    bubble: 'off-content',
    avoid: '.bk-page',
  },
};

/** First match wins. Unlisted routes use the default placement. */
export const NEX_PLACE_ROUTES: { match: RegExp; id: NexPlaceId }[] = [
  { match: /^\/account\/inbox(?:\/|$)/, id: 'compact-corner' },
  { match: /^\/thank-you(?:\/|$)/, id: 'page-clear' },
  { match: /^\/book(?:\/|$)/, id: 'book-clear' },
];

export function nexPlacementFor(path: string): NexPlacement {
  const clean = (path || '/').split('?')[0] || '/';
  const hit = NEX_PLACE_ROUTES.find((r) => r.match.test(clean));
  return NEX_PLACE_PRESETS[hit?.id ?? 'default'];
}

/** Resolve placement for the live page. Listed routes win; an inbox view also
 *  uses compact-corner so a preview of the same UI matches /account/inbox. */
export function nexPlacementNow(path: string): NexPlacement {
  const listed = nexPlacementFor(path);
  if (listed.id !== 'default') return listed;
  if (typeof document !== 'undefined' && document.querySelector('.cd-inbox')) {
    return NEX_PLACE_PRESETS['compact-corner'];
  }
  return listed;
}

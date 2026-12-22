'use client';
/**
 * CursorFx: small pointer effects for mouse/trackpad devices only (hover:hover + pointer:fine,
 * and off under reduced motion). Nothing here changes how a component looks at rest.
 *  - buttons no longer follow the cursor (magnetic pull removed); their own CSS hover is unchanged
 *  - spotlight: pricing add-on cards get a soft coral light that follows the cursor on hover
 * One passive pointermove listener.
 */
import { useEffect } from 'react';

const SPOT = '.r3-addon-list li';

export function CursorFx() {
  useEffect(() => {
    const ok = window.matchMedia('(hover: hover) and (pointer: fine)').matches && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!ok) return;
    const root = document.documentElement;
    root.classList.add('fx-on');
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const t = e.target as Element | null;
      const sp = t?.closest?.(SPOT) as HTMLElement | null;
      if (sp) {
        const r = sp.getBoundingClientRect();
        sp.style.setProperty('--fx-x', `${(((e.clientX - r.left) / r.width) * 100).toFixed(1)}%`);
        sp.style.setProperty('--fx-y', `${(((e.clientY - r.top) / r.height) * 100).toFixed(1)}%`);
      }
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onMove);
      root.classList.remove('fx-on');
    };
  }, []);
  return null;
}

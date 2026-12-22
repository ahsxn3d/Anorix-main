'use client';
/** Wires global Web Audio UI SFX by event delegation: buttons, links, cards, menu, checkout pills & route changes. */
import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { sfx, sfxEnabled } from '@/lib/sfx';
import { unlockSiteAudio } from '@/lib/synth-sfx';

const HOVER = '.r3-btn, .v6h-menu, .v6h-cta, .v6m-link, .v6h-mega-link, .ax-co-tier, .ax-co-chip, .ax-co-method, .ax-co-country-pill, .ax-phase-item, .r4-chip, button[type="button"], button[type="submit"]';
const CARD = '.r3-bc, .r3-plan, .r3-addon-list li, .ah-work, .r4-next-card, .r3-doing-card, .r4-logo';

export function SfxLayer() {
  const path = usePathname();
  const first = useRef(true);

  useEffect(() => {
    if (first.current) { first.current = false; return; }
    sfx('page-transition');
  }, [path]);

  useEffect(() => {
    let hov: Element | null = null;
    let card: Element | null = null;

    // Ensure AudioContext resumes cleanly on first user gesture if sound was already enabled in storage
    const prime = () => {
      if (sfxEnabled()) unlockSiteAudio();
    };

    const over = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const t = e.target as Element | null;
      const h = t?.closest?.(HOVER) ?? null;
      if (h !== hov) { hov = h; if (h) sfx('hover'); }
      const c = t?.closest?.(CARD) ?? null;
      if (c !== card) { card = c; if (c && !h) sfx('card-hover'); }
    };

    const click = (e: MouseEvent) => {
      prime();
      const t = e.target as Element | null;
      if (!t?.closest) return;
      if (t.closest('.nori-orb')) { sfx('nex-accessory'); return; }
      if (t.closest('.nori, .r3-psend')) return;
      const m = t.closest('.v6h-menu');
      if (m) {
        sfx(m.getAttribute('aria-expanded') === 'true' ? 'menu-close' : 'menu-open');
        return;
      }
      if (t.closest('.r3-ct-copy')) { sfx('copy'); return; }
      if (t.closest('a, button, [role="button"]')) sfx('click');
    };

    let cup = false;
    const mo = new MutationObserver(() => {
      const on = !!document.querySelector('.nori .nori-acc-cup');
      if (on && !cup) sfx('nex-sip');
      cup = on;
    });
    let tries = 0, appeared = false;
    const find = window.setInterval(() => {
      const n = document.querySelector('.nori');
      if (n) {
        mo.observe(n, { childList: true, subtree: true });
        window.clearInterval(find);
        if (!appeared && getComputedStyle(n).display !== 'none') {
          appeared = true;
          window.setTimeout(() => sfx('nex-appear'), 900);
        }
      } else if (++tries > 40) {
        window.clearInterval(find);
      }
    }, 500);

    document.addEventListener('pointerdown', prime, { passive: true, capture: true });
    document.addEventListener('keydown', prime, { passive: true, capture: true });
    document.addEventListener('pointerover', over, { passive: true });
    document.addEventListener('click', click, true);
    return () => {
      document.removeEventListener('pointerdown', prime, true);
      document.removeEventListener('keydown', prime, true);
      document.removeEventListener('pointerover', over);
      document.removeEventListener('click', click, true);
      mo.disconnect();
      window.clearInterval(find);
    };
  }, []);

  return null;
}

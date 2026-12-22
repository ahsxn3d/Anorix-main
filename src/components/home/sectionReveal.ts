/**
 * Shared homepage section reveal - y + opacity, once.
 * Safety: clearProps always; if trigger already past, snap visible;
 * ScrollTrigger.refresh after layout/fonts; never leave content hidden.
 */
import type { gsap as GsapNS } from 'gsap';

type Gsap = typeof GsapNS;

export const REVEAL = {
  y: 28,
  opacity: 0,
  duration: 0.9,
  ease: 'power3.out',
  stagger: 0.08,
  start: 'top 85%',
} as const;

function forceShow(gsap: Gsap, els: HTMLElement[]) {
  gsap.set(els, {
    clearProps: 'opacity,transform,translate,rotate,scale',
    opacity: 1,
    y: 0,
    yPercent: 0,
  });
}

function revealSafe(
  gsap: Gsap,
  targets: HTMLElement | HTMLElement[],
  opts: {
    trigger: HTMLElement;
    stagger?: number;
    yPercent?: number;
    y?: number;
    opacity?: number;
  }
) {
  const list = (Array.isArray(targets) ? targets : [targets]).filter(Boolean);
  if (!list.length) return;

  const vars: Record<string, unknown> = {
    duration: REVEAL.duration,
    ease: opts.yPercent != null ? 'expo.out' : REVEAL.ease,
    stagger: opts.stagger ?? 0,
    immediateRender: true,
    clearProps: 'opacity,transform,translate,rotate,scale',
    scrollTrigger: {
      trigger: opts.trigger,
      start: REVEAL.start,
      once: true,
      invalidateOnRefresh: true,
      toggleActions: 'play none none none',
    },
    onComplete: () => forceShow(gsap, list),
  };

  if (opts.yPercent != null) {
    vars.yPercent = opts.yPercent;
    vars.opacity = opts.opacity ?? 1;
  } else {
    vars.y = opts.y ?? REVEAL.y;
    vars.opacity = opts.opacity ?? REVEAL.opacity;
  }

  const tween = gsap.from(list, vars as any);
  const st = (tween as any).scrollTrigger as { start: number; scroll: () => number; kill: (r?: boolean) => void } | undefined;

  // If already scrolled past the start line, show now (do not leave from-state)
  if (st && st.scroll() >= st.start - 1) {
    forceShow(gsap, list);
    try {
      tween.progress(1);
      tween.kill();
      st.kill(false);
    } catch (_) {
      /* ignore */
    }
  }
}

export function applySectionReveals(gsap: Gsap, root: HTMLElement) {
  const groups = gsap.utils.toArray<HTMLElement>('.ah-reveal-group', root);
  groups.forEach((group) => {
    const kids = gsap.utils.toArray<HTMLElement>('.ah-reveal', group).filter(
      (el) => !el.matches('.px-tier, button, a')
    );
    if (!kids.length) return;
    revealSafe(gsap, kids, { trigger: group, stagger: REVEAL.stagger });
  });

  gsap.utils.toArray<HTMLElement>('.ah-reveal', root).forEach((el) => {
    if (el.closest('.ah-reveal-group')) return;
    if (el.matches('.px-tier, button, a, .ah-btn')) {
      forceShow(gsap, [el]);
      return;
    }
    revealSafe(gsap, el, { trigger: el });
  });

  gsap.utils.toArray<HTMLElement>('.ah-rise', root).forEach((el) => {
    revealSafe(gsap, el, { trigger: el, yPercent: 105, opacity: 1 });
  });

  const salvage = () => {
    const ST = (window as any).ScrollTrigger;
    if (ST?.refresh) ST.refresh();
    gsap.utils.toArray<HTMLElement>('.ah-reveal, .ah-rise, .px-tier', root).forEach((el) => {
      const op = parseFloat(getComputedStyle(el).opacity);
      const top = el.getBoundingClientRect().top;
      // Visible in/near viewport but still hidden by a stuck tween → force show
      if (top < window.innerHeight * 0.95 && top + el.getBoundingClientRect().height > 0 && op < 0.25) {
        forceShow(gsap, [el]);
      }
    });
  };

  requestAnimationFrame(() => {
    salvage();
    window.setTimeout(salvage, 350);
    window.setTimeout(salvage, 1000);
  });
  const fonts = (document as Document & { fonts?: { ready: Promise<unknown> } }).fonts;
  if (fonts?.ready) fonts.ready.then(salvage).catch(() => {});
}

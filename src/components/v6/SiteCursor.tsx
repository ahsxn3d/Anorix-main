'use client';
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

/**
 * Site-wide cursor (round 4): a crisp dot + a lagging ring rendered straight into <body>
 * (so no page transform, overlay or stacking context can hide it, the menu included).
 * The ring uses difference blending so it reads on navy and on paper sections.
 * Grows on links/buttons, becomes a coral label bubble on [data-cursor] (cards, CTAs), squashes on press.
 */
const HOT = 'a, button, [role="button"], [data-cursor], label, summary, select, .ah-tab, input[type="range"]';

export const SiteCursor: React.FC = () => {
  const [mounted, setMounted] = useState(false);
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);

  useEffect(() => { setMounted(true); }, []);

  useEffect(() => {
    if (!mounted) return;
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const html = document.documentElement;
    html.classList.add('v6-cursor');
    let x = -100, y = -100, rx = -100, ry = -100, raf = 0, seen = false;
    let mode = '', text = '';
    const set = (m: string, t: string) => {
      if (m === mode && t === text) return;
      mode = m; text = t;
      html.dataset.cur = m;
      if (label.current) label.current.textContent = t;
    };
    const tick = () => {
      raf = 0;
      rx += (x - rx) * 0.18; ry += (y - ry) * 0.18;
      if (dot.current) dot.current.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      if (ring.current) ring.current.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;
      if (Math.abs(x - rx) + Math.abs(y - ry) > 0.15) raf = requestAnimationFrame(tick);
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(tick); };
    const target = (t: Element | null) => {
      if (t?.closest?.('input:not([type="range"]):not([type="checkbox"]), textarea, [contenteditable="true"]')) { set('text', ''); return; }
      const hot = t?.closest?.(HOT) as HTMLElement | null;
      if (!hot) { set('', ''); return; }
      const lab = hot.getAttribute('data-cursor') || '';
      set(lab ? 'label' : 'hot', lab);
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      x = e.clientX; y = e.clientY;
      if (!seen) { seen = true; rx = x; ry = y; html.classList.add('v6-cursor-seen'); }
      target(e.target as Element | null);
      kick();
    };
    // content can move under a still pointer (scroll, menu opening, page swap): re-check what is under it
    let rq = 0;
    const recheck = () => { if (rq || !seen) return; rq = requestAnimationFrame(() => { rq = 0; target(document.elementFromPoint(x, y)); }); };
    const down = () => html.classList.add('v6-cursor-down');
    const up = () => html.classList.remove('v6-cursor-down');
    const leave = () => { seen = false; html.classList.remove('v6-cursor-seen'); };
    document.addEventListener('pointermove', move, { passive: true });
    document.addEventListener('pointerdown', down, { passive: true });
    document.addEventListener('pointerup', up, { passive: true });
    document.documentElement.addEventListener('mouseleave', leave);
    window.addEventListener('blur', leave);
    window.addEventListener('scroll', recheck, { passive: true });
    const mo = new MutationObserver(recheck);
    mo.observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['class'] });
    return () => {
      cancelAnimationFrame(raf); cancelAnimationFrame(rq); mo.disconnect();
      document.removeEventListener('pointermove', move);
      document.removeEventListener('pointerdown', down);
      document.removeEventListener('pointerup', up);
      document.documentElement.removeEventListener('mouseleave', leave);
      window.removeEventListener('blur', leave);
      window.removeEventListener('scroll', recheck);
      html.classList.remove('v6-cursor', 'v6-cursor-seen', 'v6-cursor-down');
      delete html.dataset.cur;
    };
  }, [mounted]);

  if (!mounted) return null;
  return createPortal(
    <>
      <div ref={ring} className="v6-cur-ring" aria-hidden="true"><span className="v6-cur-bubble"><span ref={label} className="v6-cur-label" /></span></div>
      <div ref={dot} className="v6-cur-dot" aria-hidden="true" />
    </>,
    document.body,
  );
};

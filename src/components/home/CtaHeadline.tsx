'use client';

/**
 * Closing CTA headline. Scroll-scrubbed per-character reveal: each letter rises out of a
 * padded mask (so glyphs are never clipped), blurs to sharp and fades up with a stagger; the
 * arrow draws in last. Every frame is a pure function of scroll progress, so it is exact in
 * both directions and smooth with Lenis. Transforms/opacity (+ a short blur that is dropped
 * to `none` once a letter lands). Hover: underline draws, letters lift in a wave, the arrow
 * is magnetic. Reduced motion: static text, no hover motion.
 */
import React, { useEffect, useRef } from 'react';
import { loadGsap, whenSettled } from '../site/gsap';
import { Arrow } from '../site/BlurText';

const clamp01 = (t: number) => (t < 0 ? 0 : t > 1 ? 1 : t);
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

export const CtaHeadline: React.FC<{ words: string[]; label: string; onClick: () => void }> = ({ words, label, onClick }) => {
  const btn = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const el = btn.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { el.classList.add('is-static'); return; }
    const chars = Array.from(el.querySelectorAll<HTMLElement>('.ah-cta-ch'));
    const arrow = el.querySelector<HTMLElement>('.ah-cta-arrowwrap');
    const n = chars.length;
    const span = 0.55; // share of the timeline each letter takes
    const render = (p: number) => {
      chars.forEach((c, i) => {
        const t = easeOut(clamp01((p - (i / Math.max(1, n - 1)) * (1 - span)) / span));
        c.style.transform = `translate3d(0, ${((1 - t) * 105).toFixed(2)}%, 0)`;
        c.style.opacity = (0.001 + t * 0.999).toFixed(3);
        c.style.filter = t >= 0.999 ? 'none' : `blur(${((1 - t) * 10).toFixed(2)}px)`;
      });
      if (arrow) {
        const a = easeOut(clamp01((p - 0.78) / 0.22));
        arrow.style.opacity = a.toFixed(3);
        arrow.style.setProperty('--ar', `${((1 - a) * -30).toFixed(1)}%`);
      }
      el.classList.toggle('is-done', p >= 0.999);
    };
    // only pre-hide if the headline is still below the fold (no flash for deep links / reloads mid-page)
    if (el.getBoundingClientRect().top > window.innerHeight) render(0);

    // magnetic arrow (desktop pointers only)
    let mx = 0, my = 0, tx = 0, ty = 0, raf = 0;
    const tick = () => {
      mx += (tx - mx) * 0.18; my += (ty - my) * 0.18;
      arrow?.style.setProperty('--mx', `${mx.toFixed(2)}px`);
      arrow?.style.setProperty('--my', `${my.toFixed(2)}px`);
      raf = Math.abs(tx - mx) + Math.abs(ty - my) > 0.1 ? requestAnimationFrame(tick) : 0;
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(tick); };
    const onMove = (e: PointerEvent) => {
      if (!arrow || e.pointerType !== 'mouse') return;
      const r = arrow.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
      const d = Math.hypot(dx, dy), R = Math.max(220, r.width * 3);
      const k = d < R ? (1 - d / R) * 0.3 : 0;
      const lim = r.width * 0.45;
      tx = Math.max(-lim * 0.4, Math.min(lim, dx * k)); ty = Math.max(-lim, Math.min(lim, dy * k)); kick();
    };
    const onLeave = () => { tx = 0; ty = 0; kick(); };
    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerleave', onLeave);

    let st: { kill: () => void } | null = null;
    let killed = false;
    whenSettled().then(loadGsap).then(({ ScrollTrigger }) => {
      if (killed) return;
      st = ScrollTrigger.create({
        trigger: el, start: 'top 92%', end: 'bottom 62%', scrub: 0.5,
        onUpdate: (s) => render(s.progress),
        onRefresh: (s) => render(s.progress),
      });
    });
    return () => {
      killed = true; st?.kill(); cancelAnimationFrame(raf);
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerleave', onLeave);
    };
  }, [words.join(' ')]);

  let ci = 0;
  return (
    <button ref={btn} type="button" className="ah-cta-big" onClick={onClick} aria-label={label}>
      {words.map((w, wi) => (
        <span key={`${w}-${wi}`} className="ah-cta-mask" aria-hidden="true">
          {Array.from(w).map((ch, k) => {
            const i = ci++;
            return (
              <span key={k} className="ah-cta-ch" style={{ ['--i' as string]: i } as React.CSSProperties}>
                <span className="ah-cta-ch-in">{ch}</span>
              </span>
            );
          })}
          {wi === words.length - 1 ? (
            <>
              <span className="ah-cta-arrowwrap"><Arrow className="ah-cta-arrow" /></span>
              <span className="ah-cta-line" aria-hidden="true" />
            </>
          ) : null}
        </span>
      ))}
    </button>
  );
};

export default CtaHeadline;

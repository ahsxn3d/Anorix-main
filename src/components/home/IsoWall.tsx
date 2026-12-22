'use client';

/**
 * Isometric review/service wall before footer CTA.
 * Alternating column drift scrubbed to scroll — no pin. Real reviews only.
 */
import React, { useEffect, useMemo, useRef } from 'react';
import { loadGsap, whenSettled } from '../site/gsap';
import type { ReviewItem } from '../../types';
import './iso-wall.css';

type Tile =
  | { kind: 'review'; id: string; name: string; quote: string; rating: number }
  | { kind: 'service'; id: string; name: string; blurb: string };

type Props = {
  reviews: ReviewItem[];
  services: Array<[string, string, string]>;
  ctaLabel: string;
  onCta: () => void;
};

export const IsoWall: React.FC<Props> = ({ reviews, services, ctaLabel, onCta }) => {
  const root = useRef<HTMLElement>(null);

  const tiles: Tile[] = useMemo(() => {
    const fromReviews: Tile[] = (reviews || [])
      .filter((r) => (r.comment || '').trim().length > 0)
      .map((r) => ({
        kind: 'review' as const,
        id: String(r.id),
        name: r.name || 'Client',
        quote: (r.comment || '').trim(),
        rating: r.rating || 5,
      }));
    if (fromReviews.length >= 6) return fromReviews.slice(0, 18);
    const fill: Tile[] = services.map((s, i) => ({
      kind: 'service' as const,
      id: `svc-${i}`,
      name: s[1],
      blurb: s[2],
    }));
    return [...fromReviews, ...fill, ...fromReviews, ...fill].slice(0, 18);
  }, [reviews, services]);

  const cols = useMemo(() => {
    const c: Tile[][] = [[], [], []];
    tiles.forEach((t, i) => c[i % 3].push(t));
    // ensure columns have enough for drift
    c.forEach((col, i) => {
      if (col.length < 4) c[i] = [...col, ...tiles, ...col].slice(0, 6);
    });
    return c;
  }, [tiles]);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const mobile = window.matchMedia('(max-width: 899px)').matches;
    if (reduced || mobile) {
      el.classList.add(reduced ? 'is-static' : 'is-mobile');
      return;
    }

    let killed = false;
    let st: { kill: () => void } | null = null;
    whenSettled(800).then(loadGsap).then(({ gsap, ScrollTrigger }) => {
      if (killed) return;
      const columns = Array.from(el.querySelectorAll<HTMLElement>('.ah-iso-col'));
      st = ScrollTrigger.create({
        trigger: el,
        start: 'top bottom',
        end: 'bottom top',
        scrub: 0.5,
        onUpdate: (self) => {
          const p = self.progress;
          columns.forEach((col, i) => {
            const dir = i % 2 === 0 ? 1 : -1;
            gsap.set(col, { y: dir * (p - 0.5) * 120 });
          });
        },
      });
    });
    return () => {
      killed = true;
      st?.kill();
    };
  }, [cols.length]);

  useEffect(() => {
    const btn = root.current?.querySelector<HTMLElement>('.ah-iso-cta');
    if (!btn) return;
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let killed = false;
    const cleanups: Array<() => void> = [];
    loadGsap().then(({ gsap }) => {
      if (killed) return;
      const move = (e: PointerEvent) => {
        const r = btn.getBoundingClientRect();
        const x = e.clientX - (r.left + r.width / 2);
        const y = e.clientY - (r.top + r.height / 2);
        gsap.to(btn, { x: x * 0.2, y: y * 0.16, duration: 0.7, ease: 'elastic.out(1, 0.5)', overwrite: 'auto' });
      };
      const leave = () => {
        gsap.to(btn, { x: 0, y: 0, duration: 0.85, ease: 'elastic.out(1, 0.5)', overwrite: 'auto' });
      };
      btn.addEventListener('pointermove', move);
      btn.addEventListener('pointerleave', leave);
      cleanups.push(() => {
        btn.removeEventListener('pointermove', move);
        btn.removeEventListener('pointerleave', leave);
      });
    });
    return () => {
      killed = true;
      cleanups.forEach((fn) => fn());
    };
  }, []);

  return (
    <section ref={root} className="ah-iso ah-bleed" aria-label="Start a project">
      <div className="ah-iso-wall" aria-hidden="true">
        {cols.map((col, i) => (
          <div key={i} className="ah-iso-col">
            {[...col, ...col].map((t, k) => (
              <article key={`${t.id}-${k}`} className={`ah-iso-tile is-${t.kind}`}>
                {t.kind === 'review' ? (
                  <>
                    <p className="ah-iso-quote">“{t.quote.slice(0, 110)}{t.quote.length > 110 ? '…' : ''}”</p>
                    <p className="ah-iso-meta">{t.name} · {t.rating}/5</p>
                  </>
                ) : (
                  <>
                    <p className="ah-iso-svc">{t.name}</p>
                    <p className="ah-iso-meta">{t.blurb}</p>
                  </>
                )}
              </article>
            ))}
          </div>
        ))}
      </div>
      <div className="ah-iso-veil" aria-hidden="true" />
      <div className="ah-iso-center">
        <p className="ah-chapter"><span className="ah-serif">08</span><span className="ah-chapter-rule" /><span>Next step</span></p>
        <button type="button" className="ah-iso-cta" onClick={onCta}>
          <span className="ah-iso-cta-glow" aria-hidden="true" />
          <span className="ah-iso-cta-shine" aria-hidden="true" />
          <span className="ah-iso-cta-kicker">Ready when you are</span>
          <span className="ah-iso-cta-label">{ctaLabel || 'Start a project'}</span>
          <span className="ah-iso-cta-arrow" aria-hidden="true">→</span>
        </button>
      </div>
    </section>
  );
};

export default IsoWall;

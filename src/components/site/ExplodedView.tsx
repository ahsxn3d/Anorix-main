'use client';

/**
 * Exploded stack layers for project detail.
 * Real techStack strings only - no fake metrics. Scrubbed fan, no pin.
 */
import React, { useEffect, useRef } from 'react';
import { loadGsap, whenSettled } from './gsap';
import './exploded-view.css';

type Props = {
  layers: string[];
  title?: string;
};

export const ExplodedView: React.FC<Props> = ({ layers, title = 'Stack layers' }) => {
  const root = useRef<HTMLElement>(null);
  const list = (layers || []).map((l) => (l || '').trim()).filter(Boolean);

  useEffect(() => {
    const el = root.current;
    if (!el || list.length === 0) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const mobile = window.matchMedia('(max-width: 899px)').matches;
    if (reduced || mobile) {
      el.classList.add(reduced ? 'is-static' : 'is-mobile');
      return;
    }

    let killed = false;
    let st: { kill: () => void } | null = null;
    whenSettled(500).then(loadGsap).then(({ gsap, ScrollTrigger }) => {
      if (killed) return;
      const cards = Array.from(el.querySelectorAll<HTMLElement>('.ah-xpl-layer'));
      gsap.set(cards, { transformOrigin: '50% 100%', force3D: true });
      st = ScrollTrigger.create({
        trigger: el,
        start: 'top 80%',
        end: 'bottom 40%',
        scrub: 0.5,
        onUpdate: (self) => {
          const p = self.progress;
          const mid = (cards.length - 1) / 2;
          cards.forEach((card, i) => {
            const t = Math.min(1, Math.max(0, p * 1.15 - i * 0.04));
            gsap.set(card, {
              y: -t * (28 + i * 18),
              z: t * (40 + i * 12),
              rotateX: t * 8,
              rotateY: (i - mid) * t * 6,
              opacity: 0.35 + t * 0.65,
              force3D: true,
            });
          });
        },
      });
    });

    return () => {
      killed = true;
      st?.kill();
    };
  }, [list.join('|')]);

  if (!list.length) return null;

  return (
    <section ref={root} className="ah-xpl" aria-label={title}>
      <p className="ah-label ah-xpl-label">{title}</p>
      <ol className="ah-xpl-stack">
        {list.map((layer, i) => (
          <li key={layer + '-' + i} className="ah-xpl-layer" style={{ zIndex: list.length - i }}>
            <span className="ah-xpl-idx">{String(i + 1).padStart(2, '0')}</span>
            <span className="ah-xpl-name">{layer}</span>
          </li>
        ))}
      </ol>
    </section>
  );
};

export default ExplodedView;

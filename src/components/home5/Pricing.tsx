'use client';
import React, { useEffect, useRef } from 'react';
import { Head } from './Head';
import { useReveal, onEnter } from './useReveal';
import { loadGsap } from '../site/gsap';
import type { Tier } from '../../lib/pricing';

const priceLabel = (t: Tier) => (t.from && t.from > 0 ? `$${t.from.toLocaleString('en-US')}` : null);

/**
 * Elastic stack: the three cards start stacked on the middle card and spring
 * out into their slots with an elastic ease when the section enters. Hover
 * lifts a card on a springy curve. Prices come only from the DB tiers.
 */
export const Pricing: React.FC<{ tiers: Tier[]; onPick: (id: string) => void; onQuote: () => void }> = ({ tiers, onPick, onQuote }) => {
  const root = useRef<HTMLElement>(null);
  const deck = useRef<HTMLDivElement>(null);
  useReveal(root);
  const list = (tiers || []).slice(0, 3);

  useEffect(() => {
    const d = deck.current;
    if (!d) return;
    const cards = Array.from(d.querySelectorAll<HTMLElement>('.h5-tier'));
    if (!cards.length) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) { d.classList.add('is-spread'); return; }
    d.classList.add('is-stacked');
    let killed = false;
    const off = onEnter(d, async () => {
      const { gsap } = await loadGsap();
      if (killed) return;
      const mid = cards[Math.floor(cards.length / 2)].getBoundingClientRect();
      const mobile = window.innerWidth < 900;
      cards.forEach((c, i) => {
        const r = c.getBoundingClientRect();
        const dx = mobile ? 0 : mid.left - r.left;
        const dy = mobile ? (mid.top - r.top) * 0.85 : 0;
        const rot = (i - (cards.length - 1) / 2) * -5;
        gsap.fromTo(
          c,
          { x: dx, y: dy + i * 10, rotate: rot, scale: 0.94, opacity: i === 1 ? 1 : 0.9 },
          { x: 0, y: 0, rotate: 0, scale: 1, opacity: 1, duration: 1.5, delay: 0.08 + Math.abs(i - 1) * 0.06, ease: 'elastic.out(1, 0.55)', clearProps: 'transform,opacity' },
        );
      });
      d.classList.remove('is-stacked');
      d.classList.add('is-spread');
    });
    return () => { killed = true; off(); };
  }, [list.length]);

  return (
    <section ref={root} className="h5-sec h5-pricing h5-light" id="pricing" aria-label="Pricing">
      <div className="h5-wrap">
        <Head
          n="04"
          label="Pricing"
          title={<>Clear packages. <em>Fixed quotes.</em></>}
          lead="Starting points. Fixed quote after a short call."
          side={
            <button type="button" className="h5-btn h5-btn-ghost" onClick={onQuote}>
              <span>Build your own estimate</span>
            </button>
          }
        />
        <div ref={deck} className="h5-tiers">
          {list.map((t, i) => {
            const price = priceLabel(t);
            return (
              <article key={t.id} className={`h5-tier ${i === 1 ? 'is-feature' : ''}`} style={{ zIndex: i === 1 ? 3 : 2 - Math.abs(i - 1) }}>
                <div className="h5-tier-top">
                  <p className="h5-tier-name">{t.name}</p>
                </div>
                <p className="h5-tier-price">
                  {price ? (<><small>From</small>{price}</>) : <span className="h5-tbd">TBD, contact us</span>}
                </p>
                <p className="h5-tier-weeks">{t.weeks}</p>
                <ul>
                  {(t.includes || []).slice(0, 3).map((x) => (<li key={x}>{x}</li>))}
                </ul>
                <button type="button" className={`h5-btn ${i === 1 ? 'h5-btn-solid' : 'h5-btn-ghost'}`} onClick={() => onPick(t.id)}>
                  <span>Start with {t.name}</span>
                </button>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};

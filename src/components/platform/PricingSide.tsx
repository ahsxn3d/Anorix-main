'use client';
/**
 * Sticky companion column for the pricing tier stack: what the picked tier gets (animated
 * compare), a live timeline preview of its weeks, the guarantees, and FAQ chips. Plain facts
 * only: no testimonials, no invented stats.
 */
import React from 'react';
import type { TierId } from '../../lib/pricing';

const ROWS: { k: string; v: Record<TierId, string | boolean> }[] = [
  { k: 'Pages', v: { standard: 'Up to 5', pro: 'Up to 12', premium: 'Up to 20' } },
  { k: 'Custom design + scroll motion', v: { standard: true, pro: true, premium: true } },
  { k: 'CMS you edit yourself', v: { standard: false, pro: true, premium: true } },
  { k: 'User accounts', v: { standard: false, pro: true, premium: true } },
  { k: 'Live 3D scenes included', v: { standard: '0', pro: '1', premium: '2' } },
  { k: 'Payments + client area', v: { standard: false, pro: false, premium: true } },
  { k: 'Revision rounds', v: { standard: '1 per page', pro: '2 rounds', premium: '2 + 30 days fixes' } },
];
const WEEKS: Record<TierId, { h: string; w: number }[]> = {
  standard: [{ h: 'Brief', w: 0.5 }, { h: 'Design', w: 1 }, { h: 'Build', w: 1 }, { h: 'Launch', w: 0.5 }],
  pro: [{ h: 'Brief', w: 0.5 }, { h: 'Design', w: 1.5 }, { h: 'Build', w: 2.5 }, { h: 'Launch', w: 0.5 }],
  premium: [{ h: 'Brief', w: 1 }, { h: 'Design', w: 2 }, { h: 'Build', w: 4 }, { h: 'Launch', w: 1 }],
};
const PROMISES = [
  ['Delivery date in writing', 'The scope comes with a target launch week, agreed before you pay anything.'],
  ['Revisions that are real', 'Every page gets its rounds on the live build, not on a picture of it.'],
  ['Secure payment', 'Cards go through Lemon Squeezy or Paddle. Nothing about your card touches this site.'],
  ['Pay in milestones', 'A 30% deposit starts the work. Final scope is confirmed with you first.'],
];
const FAQ = ['Do I own the code?', 'What if I need changes later?', 'Can you work with my designer?', 'How do the 3D scenes run on phones?', 'Do you sign NDAs?'];

export const PricingSide: React.FC<{ tier: TierId; name: string }> = ({ tier, name }) => {
  const weeks = WEEKS[tier];
  const total = weeks.reduce((a, b) => a + b.w, 0);
  return (
    <aside className="px-side-col" aria-label={`What ${name} includes`}>
      <div className="px-sc-card" data-r>
        <span className="px-tag">What you get / {name}</span>
        <ul className="px-cmp">
          {ROWS.map((r, i) => {
            const v = r.v[tier];
            const off = v === false;
            return (
              <li key={r.k} className={off ? 'is-off' : 'is-on'} style={{ ['--i' as string]: i } as React.CSSProperties}>
                <span>{r.k}</span>
                <b key={`${tier}-${r.k}`} className="px-cmp-v">{v === true ? '✓' : v === false ? '·' : v}</b>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="px-sc-card" data-r>
        <div className="px-tl-head"><span className="px-tag">Timeline preview</span><span className="ah-label">{total} weeks</span></div>
        <div className="px-tl" key={tier}>
          {weeks.map((s, i) => (
            <div key={s.h} className="px-tl-seg" style={{ flexGrow: s.w, ['--i' as string]: i } as React.CSSProperties}>
              <i /><span>{s.h}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="px-sc-card" data-r>
        <span className="px-tag">Guarantees</span>
        <ul className="px-prom">{PROMISES.map(([h, p]) => <li key={h}><b>{h}</b><span>{p}</span></li>)}</ul>
      </div>

      <div className="px-faqchips" data-r>
        {FAQ.map((q) => <a key={q} href="/faq" className="px-chip">{q}</a>)}
      </div>
    </aside>
  );
};

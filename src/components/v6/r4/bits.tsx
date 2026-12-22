'use client';
import Link from 'next/link';
import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { softNavigate } from '../../site/navigate';
import { Btn } from '../r3/ui';

const EMAIL = 'ahsxn3d@gmail.com';

/** "Own budget" band under the packages: type a number, land on /contact with it prefilled. */
export const BudgetBand: React.FC<{ light?: boolean }> = () => {
  const router = useRouter();
  const [v, setV] = useState('');
  const go = (e: React.FormEvent) => {
    e.preventDefault();
    const n = Number(v.replace(/[^0-9.]/g, ''));
    const q = new URLSearchParams({ package: 'custom' });
    if (n > 0) q.set('budget', String(Math.round(n)));
    softNavigate(`/contact?${q.toString()}`, (h) => router.push(h));
  };
  return (
    <div className="r4-budget" data-r>
      <div>
        <span className="r4-budget-k">Custom scope</span>
        <h3>Have your own scope <em>or budget?</em> Tell me.</h3>
        <p>Not every project fits a package. Share the number you have in mind and I will tell you honestly what it can cover. Custom pricing: TBD, contact us.</p>
      </div>
      <form className="r4-budget-form" onSubmit={go}>
        <label className="r4-budget-in">
          <span aria-hidden="true">$</span>
          <input inputMode="numeric" value={v} onChange={(e) => setV(e.target.value)} placeholder="Budget in USD" aria-label="Your budget in US dollars" maxLength={9} />
          <Btn type="submit" label="Tell me" variant="solid" size="sm" arrow cursor="Go" />
        </label>
        <p className="r4-budget-alt"><a href={`mailto:${EMAIL}?subject=${encodeURIComponent('Custom project budget')}`}>{EMAIL}</a><Link href="/contact?package=custom" onClick={(e) => { e.preventDefault(); softNavigate('/contact?package=custom', (h) => router.push(h)); }}>Open the contact form</Link></p>
      </form>
    </div>
  );
};

/** Multi-row, alternating-direction marquee (clear, high-contrast phrases). */
export const MqRows: React.FC<{ rows: string[][]; light?: boolean; small?: number[]; className?: string }> = ({ rows, light, small = [1], className = '' }) => (
  <div className={`r4-mq ${light ? 'r4-light' : ''} ${className}`} aria-label={rows.flat().join(', ')}>
    {rows.map((r, i) => (
      <div key={i} className={`r4-mq-row ${i % 2 ? 'is-rev' : ''} ${small.includes(i) ? 'r4-mq-row--sm' : ''}`} style={{ ['--sp' as string]: `${46 + i * 14}s` }} aria-hidden="true">
        {[0, 1].map((k) => <div key={k}>{r.map((t, j) => <span key={j}>{t}</span>)}</div>)}
      </div>
    ))}
  </div>
);

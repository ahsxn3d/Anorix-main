'use client';
import React from 'react';
import { useRouter } from 'next/navigation';
import { softNavigate } from '../site/navigate';
import { Btn, Kicker } from './r3/ui';
import { tilt, untilt } from './r3/Home';
import type { Platform } from '../../data/platforms';

const Arrow = () => (
  <svg viewBox="0 0 16 16" aria-hidden="true">
    <path d="M3 13L13 3M13 3H5.5M13 3V10.5" fill="none" stroke="currentColor" strokeWidth="1.6" />
  </svg>
);

/** Homepage band for live Anorix platforms. Same cards; the list comes from CMS (visible flag). */
export const PlatformsBand: React.FC<{ items: Platform[] }> = ({ items }) => {
  const router = useRouter();
  const open = (slug: string) => softNavigate(`/platforms/${slug}`, (h) => router.push(h));
  const list = items.filter((p) => p.visible === true);
  const only = list.length === 1 ? list[0] : null;
  if (!list.length) return null; // nothing live to show: no empty section on the home page

  return (
    <section className="r3-sec r3-light r4-doing" id="platforms" aria-label="Platforms">
      <div className="r3-wrap">
        <Kicker n="03" light>Platforms</Kicker>
        <h2 className="r3-h2" data-r>The Anorix <em>system.</em></h2>
        <p className="r3-lead" data-r>
          {only
            ? `${only.name} is the first product. More will appear here when they are ready.`
            : 'Products from the studio, listed only when they are ready to show.'}
        </p>
        <div className="r3-doing r4-doing-grid">
          {list.map((p, i) => (
            <div key={p.slug} className="r4-cell" data-r style={{ ['--i' as string]: i }}>
              <article className="r3-doing-card r4-card" onPointerMove={tilt} onPointerLeave={untilt}>
                <span className="r4-sweep" aria-hidden="true" />
                <button type="button" className="r3-wcard-hit" onClick={() => open(p.slug)} aria-label={`Open ${p.name}`} data-cursor="View" data-nori={`pc-${p.slug}`} />
                <span className="r3-doing-n">{String(i + 1).padStart(2, '0')}</span>
                <span className="r3-tag">{p.badge}</span>
                <h3>{p.name}</h3>
                <p>{p.tagline}</p>
                <ul>
                  <li>{p.kicker}</li>
                  <li>{p.domain}</li>
                </ul>
                <span className="r3-wcard-go" aria-hidden="true"><Arrow /></span>
              </article>
            </div>
          ))}
        </div>
        <div className="r3-endcta-acts" style={{ marginTop: 36 }} data-r>
          {only ? (
            <Btn href={`/platforms/${only.slug}`} label={`More about ${only.name}`} variant="ink" arrow cursor="Go" />
          ) : (
            <Btn href="/platforms" label="All platforms" variant="ink" arrow cursor="Go" />
          )}
        </div>
      </div>
    </section>
  );
};

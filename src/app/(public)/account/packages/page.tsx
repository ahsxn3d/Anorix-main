import React from 'react';
import type { Metadata } from 'next';
import { getTiers } from '@/lib/cms';
import { usd } from '@/lib/pricing';
import { Btn } from '@/components/v6/r3/ui';
import { SectionHead } from '@/components/account/EmptyState';

export const metadata: Metadata = { title: 'Packages' };
export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function PackagesPage() {
  const tiers = (await getTiers()).slice(0, 3);
  return (
    <div className="cd-section">
      <SectionHead
        title="Packages"
        lede="Starting points for a new project, using the same prices as on the site. A fixed quote comes after a brief."
      />
      <div className="cd-plans">
        {tiers.map((t) => (
          <article key={t.id} className="cd-card ax-glass cd-plan" data-nori="cd-packages-go">
            <header className="cd-card-top">
              <h2>{t.name}</h2>
              {t.recommended || t.id === 'pro' ? <span className="cd-plan-flag">Recommended</span> : null}
            </header>
            <p className="cd-plan-pitch">{t.pitch}</p>
            <p className="cd-plan-price">{t.from ? <>from {usd(t.from)}</> : 'Custom quote'}</p>
            {t.weeks ? <p className="cd-plan-meta">{t.weeks}</p> : null}
            {t.includes?.length ? (
              <ul className="cd-plan-list">
                {t.includes.map((item) => <li key={item}>{item}</li>)}
              </ul>
            ) : null}
            <span className="cd-nori" data-nori="cd-brief">
              <Btn href={`/account/brief?package=${t.id}`} label={t.ctaLabel || `Start with ${t.name}`} variant="cream" size="sm" />
            </span>
          </article>
        ))}
        <article className="cd-card ax-glass cd-plan" data-nori="cd-packages-go">
          <header className="cd-card-top"><h2>Custom</h2></header>
          <p className="cd-plan-pitch">Anything outside these packages, scoped together on a short call.</p>
          <p className="cd-plan-price">Custom quote</p>
          <ul className="cd-plan-list">
            <li>Your own mix of pages and features</li>
            <li>Fixed quote once scoped</li>
          </ul>
          <span className="cd-nori" data-nori="cd-brief">
            <Btn href="/account/brief?package=custom" label="Ask for a quote" variant="cream" size="sm" />
          </span>
        </article>
      </div>
    </div>
  );
}

'use client';

/**
 * Homepage pricing — clean card set with subtle elastic hover.
 * Real tier prices only. Fits one screen. No fanned stack.
 */
import React from 'react';
import { SectionHeader } from './SectionHeader';
import { RollButton } from '../site/RollLabel';
import { type Tier, usd } from '../../lib/pricing';
import './home-system.css';
import './elastic-pricing.css';

export const HomePricing: React.FC<{ tiers: Tier[]; onOpen: () => void }> = ({ tiers, onOpen }) => {
  const list = tiers.slice(0, 3);
  return (
    <section className="ah-section ah-pricing ah-bleed hs-section hs-fit ah-elastic-pricing" aria-label="Pricing">
      <div className="hs-container">
        <SectionHeader
          label="Pricing"
          title={
            <>
              Clear packages.
              <em> Locked price.</em>
            </>
          }
          lead="Starting prices from the live plan. Configure extras before you pay."
        />
        <div className="px-cards hs-grid-3" role="list">
          {list.map((tier, i) => (
            <article key={tier.id} className="px-card hs-card" role="listitem">
              <div className="px-card-top">
                <span className="px-card-n">{String(i + 1).padStart(2, '0')}</span>
                <span className="px-card-weeks">{tier.weeks}</span>
              </div>
              <h3 className="px-card-title">{tier.name}</h3>
              <p className="px-card-price">
                from <strong>{usd(tier.from)}</strong>
              </p>
              <p className="px-card-pitch">{tier.pitch}</p>
              <RollButton
                label={i === 1 ? 'Configure' : `View ${tier.name}`}
                className="ah-btn ah-btn-ghost px-card-cta"
                onClick={onOpen}
              />
            </article>
          ))}
        </div>
        <p className="px-book-row">
          Need something else?{' '}
          <RollButton label="Build a custom quote" className="ah-link" href="/quote" />
        </p>
      </div>
    </section>
  );
};

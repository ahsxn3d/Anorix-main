'use client';

import React, { useState, useRef, useEffect } from 'react';
import { loadGsap, whenSettled } from '../site/gsap';
import { RollButton } from '../site/RollLabel';
import { SectionHeader } from './SectionHeader';
import { type Tier } from '../../lib/pricing';
import './elastic-pricing-master.css';

type LayoutMode = 'spread' | 'arc' | 'cascade';

const DEFAULT_TIERS = [
  {
    id: 'spark',
    name: 'Spark',
    price: '$2,500',
    weeks: '1-2 weeks',
    pitch: 'High-impact landing or product site with bespoke kinetic craft.',
    features: ['1 Flagship Page', 'SplitText + 2D Motion', 'Sound-Ready', 'Lighthouse 95+ Score', '2 Revision Sprints'],
  },
  {
    id: 'orbit',
    name: 'Orbit',
    price: '$6,500',
    weeks: '3-4 weeks',
    pitch: 'Complete multi-page studio presence for scale-ups and founders.',
    features: ['Full Studio Architecture', 'Elastic Systems + Micro-FX', 'CMS Integration', 'Client Portal Ready', 'Priority Support'],
    featured: true,
  },
  {
    id: 'nova',
    name: 'Nova',
    price: 'Custom',
    weeks: 'Ongoing',
    pitch: 'Dedicated partner for marketing sites, product UI, and dashboard systems.',
    features: ['Unlimited Queue', 'Admin & Client Dashboards', 'Brand System Scalability', 'Same-Day Async Comms', 'Cancel Anytime'],
  },
];

export const ElasticPricing: React.FC<{ tiers?: Tier[]; onOpen?: () => void }> = ({ tiers, onOpen }) => {
  const root = useRef<HTMLElement>(null);
  const deckRef = useRef<HTMLDivElement>(null);
  const [activeIdx, setActiveIdx] = useState(1);
  const [layout, setLayout] = useState<LayoutMode>('spread');
  const [isHovered, setIsHovered] = useState(false);
  const [scopeHours, setScopeHours] = useState(40);
  const [billingCycle, setBillingCycle] = useState<'project' | 'monthly'>('project');
  const digitRef = useRef<HTMLSpanElement>(null);

  const cardList = tiers && tiers.length >= 3 ? tiers.slice(0, 3).map((t, idx) => ({
    id: t.id,
    name: t.name,
    price: idx === 0 ? '$2,500' : idx === 1 ? '$6,500' : 'Custom',
    weeks: t.weeks || (idx === 0 ? '1-2 wks' : idx === 1 ? '3-4 wks' : 'Ongoing'),
    pitch: t.pitch,
    features: DEFAULT_TIERS[idx].features,
    featured: idx === 1,
  })) : DEFAULT_TIERS;

  // Animate slot machine digits
  const onSliderChange = (val: number) => {
    setScopeHours(val);
    const targetEl = digitRef.current;
    if (!targetEl) return;

    loadGsap().then(({ gsap }) => {
      const current = Number(targetEl.textContent?.replace(/[^0-9]/g, '')) || val;
      const targetVal = billingCycle === 'project' ? val * 85 : Math.round((val * 75) / 10) * 10;
      const obj = { v: current };
      gsap.to(obj, {
        v: targetVal,
        duration: 0.45,
        ease: 'power3.out',
        onUpdate: () => {
          if (targetEl) {
            targetEl.textContent = `$${Math.round(obj.v).toLocaleString()}`;
          }
        },
      });
    });
  };

  // Elastic card repositioning based on mode and active card
  useEffect(() => {
    const deck = deckRef.current;
    if (!deck) return;

    loadGsap().then(({ gsap }) => {
      const cards = gsap.utils.toArray<HTMLElement>('.ep-card', deck);
      cards.forEach((card, i) => {
        const diff = i - activeIdx;
        let targetX = 0;
        let targetY = 0;
        let targetRot = 0;
        let targetScale = i === activeIdx ? 1.02 : 0.94;
        let zIdx = 10 - Math.abs(diff);

        if (layout === 'spread') {
          targetX = diff * 320;
          targetY = Math.abs(diff) * 14;
          targetRot = diff * 2.5;
        } else if (layout === 'arc') {
          targetX = diff * 280;
          targetY = Math.abs(diff) * 36;
          targetRot = diff * 7;
        } else if (layout === 'cascade') {
          targetX = diff * 48;
          targetY = diff * 32;
          targetRot = diff * 4;
        }

        if (isHovered && layout !== 'spread') {
          targetX += diff * 40;
        }

        gsap.to(card, {
          x: targetX,
          y: targetY,
          rotation: targetRot,
          scale: targetScale,
          zIndex: zIdx,
          duration: 0.6,
          ease: 'elastic.out(1, 0.65)',
          overwrite: 'auto',
        });
      });
    });
  }, [activeIdx, layout, isHovered]);

  return (
    <section ref={root} className="ah-elastic-pricing-section hs-section" id="pricing" aria-label="Pricing" data-section="pricing">
      <div className="hs-container">
        <div className="ep-top-row">
          <SectionHeader
            label="Pricing"
            title={
              <>
                Predictable orbits.
                <em> Locked price.</em>
              </>
            }
            lead="Fixed-scope studio packages and transparent ongoing partner retainers."
          />

          <div className="ep-layout-toggles" role="group" aria-label="Deck layout toggles">
            {(['spread', 'arc', 'cascade'] as LayoutMode[]).map((mode) => (
              <button
                key={mode}
                type="button"
                className={`ep-toggle-btn ${layout === mode ? 'is-active' : ''}`}
                onClick={() => setLayout(mode)}
              >
                {mode.toUpperCase()}
              </button>
            ))}
          </div>
        </div>

        <div
          ref={deckRef}
          className="ep-deck-stage"
          onPointerEnter={() => setIsHovered(true)}
          onPointerLeave={() => setIsHovered(false)}
        >
          {cardList.map((tier, idx) => (
            <article
              key={tier.id}
              className={`ep-card ${tier.featured ? 'is-featured' : ''} ${idx === activeIdx ? 'is-front' : ''}`}
              onClick={() => setActiveIdx(idx)}
              tabIndex={0}
              onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && setActiveIdx(idx)}
            >
              <div className="ep-card-top">
                <span className="ep-badge">{tier.name}</span>
                <span className="ep-timeline">{tier.weeks}</span>
              </div>

              <div className="ep-price-block">
                <span className="ep-price font-display">{tier.price}</span>
                <span className="ep-subtext">{tier.pitch}</span>
              </div>

              <ul className="ep-feature-list">
                {tier.features.map((f, fi) => (
                  <li key={fi} className="ep-feature-item">
                    <svg className="ep-check" width="14" height="14" viewBox="0 0 14 14" fill="none">
                      <path d="M2.5 7.5L5.5 10.5L11.5 3.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    <span>{f}</span>
                  </li>
                ))}
              </ul>

              <div className="ep-cta-row">
                <RollButton
                  label="Select Orbit"
                  className={tier.featured ? 'ah-btn ah-btn-primary' : 'ah-btn ah-btn-ghost'}
                  onClick={onOpen}
                />
              </div>
            </article>
          ))}
        </div>

        {/* Rolling Quote Slider */}
        <div className="ep-slider-wrap">
          <div className="ep-slider-box">
            <div className="ep-slider-head">
              <div className="ep-slider-meta">
                <span className="ep-slider-label">Rough Scope Estimator</span>
                <p className="ep-slider-hint">Slide hours for real-time gut check</p>
              </div>

              <div className="ep-pill-toggle">
                <button
                  type="button"
                  className={`ep-pill ${billingCycle === 'project' ? 'is-active' : ''}`}
                  onClick={() => setBillingCycle('project')}
                >
                  Project Fixed
                </button>
                <button
                  type="button"
                  className={`ep-pill ${billingCycle === 'monthly' ? 'is-active' : ''}`}
                  onClick={() => setBillingCycle('monthly')}
                >
                  Monthly Retainer
                </button>
              </div>
            </div>

            <div className="ep-slider-readout">
              <span className="ep-hours-tag font-display">{scopeHours} Estimated Hours</span>
              <span ref={digitRef} className="ep-cost-digits font-display">
                ${(scopeHours * 85).toLocaleString()}
              </span>
            </div>

            <input
              type="range"
              min="16"
              max="120"
              step="4"
              value={scopeHours}
              onChange={(e) => onSliderChange(Number(e.target.value))}
              className="ep-range-input"
              aria-label="Scope hours estimate slider"
            />
          </div>
        </div>
      </div>
    </section>
  );
};

export default ElasticPricing;

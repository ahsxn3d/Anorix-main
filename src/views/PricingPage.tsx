'use client';
import React, { useMemo, useState } from 'react';
import { usd, ADDONS, type Tier } from '../lib/pricing';
import { CarePlansSection } from '../components/v6/r4/PricingExtras';
import { PixelBand } from '../components/home5/PixelBand';
import { PlanCard } from '../components/v6/r3/Home';
import { CustomScopeCard } from '../components/site/CustomScopeCard';
import { ScrollPhaseRail, PRICING_PHASES } from '../components/site/ScrollPhaseRail';
import { Btn, Split, Kicker } from '../components/v6/r3/ui';
import '../components/home5/home5.css';

/** Pricing: honest starting prices, compare toggle, care plans right under packages, custom scope, and add-ons on crisp light surface. Checkout & brief live on /contact. */
const EXTRA_META: Record<string, { scope: string; tag: string }> = {
  pages: { scope: 'Matched to your design system, responsive & animated.', tag: '1–2 days / page' },
  render: { scope: 'Custom Three.js / R3F / WebGL and GLSL shader hero or showcase.', tag: '4–6 days' },
  cms: { scope: 'Edit copy, projects & blog posts without touching code.', tag: '3–4 days' },
  auth: { scope: 'Accounts, a protected dashboard, and a session flow.', tag: '3–5 days' },
  pay: { scope: 'Stripe, regional rails, invoicing & webhook handoff.', tag: '3–4 days' },
  i18n: { scope: 'Full second-language routing, switcher & SEO tags.', tag: '2–3 days' },
  rush: { scope: 'Dedicated priority sprint when launch date is tight.', tag: 'Priority queue' },
};

export const PricingPage: React.FC<{ tiers: Tier[]; prefillName?: string | null; prefillEmail?: string | null }> = ({ tiers }) => {
  const list = tiers.slice(0, 3);
  const [mode, setMode] = useState<'cards' | 'table'>('cards');
  const rows = useMemo(() => Array.from(new Set(list.flatMap((t) => t.includes || []))), [list]);

  return (
    <div className="ah-page v6-page r3-page r3-pricing">
      <ScrollPhaseRail phases={PRICING_PHASES} label="Pricing sections" />
      <section className="r3-phero">
        <div className="ah-glow" aria-hidden="true" />
        <div className="r3-wrap">
          <p className="r3-kicker"><span>01</span><i />Pricing</p>
          <h1 className="r3-d1 r3-anim"><Split text="Simple" /> <Split text="pricing." accent={['pricing.']} start={6} /></h1>
          <div className="r3-strip">
            <div><b>Fixed</b><span>Quote before you pay</span></div>
            <div><b>Yours</b><span>Code and accounts</span></div>
            <div><b>Direct</b><span>You talk to the developer</span></div>
            <p>Prices below are starting points. After a short call you get one fixed price for your exact scope. Anything unusual: TBD, contact us.</p>
          </div>
        </div>
      </section>

      <PixelBand dir="in" />
      <section className="r3-sec r3-light" id="packages">
        <div className="r3-wrap">
          <div className="r3-pp-head">
            <div>
              <Kicker n="02" light>Packages</Kicker>
              <h2 className="r3-h2" data-r>Pick a <em>starting point.</em></h2>
            </div>
            <div className="r3-seg" role="group" aria-label="View packages as">
              <button type="button" aria-pressed={mode === 'cards'} className={mode === 'cards' ? 'is-on' : ''} onClick={() => setMode('cards')}>Cards</button>
              <button type="button" aria-pressed={mode === 'table'} className={mode === 'table' ? 'is-on' : ''} onClick={() => setMode('table')}>Compare</button>
              <span className="r3-seg-k" style={{ transform: mode === 'table' ? 'translateX(100%)' : 'none' }} aria-hidden="true" />
            </div>
          </div>
          {mode === 'cards' ? (
            <div className="r3-plans-grid r3-pp-grid">
              {list.map((t, i) => <PlanCard key={t.id} t={t} i={i} feature={t.id === 'pro'} full />)}
              <CarePlansSection variant="light" />
              <CustomScopeCard />
            </div>
          ) : (
            <div className="r3-cmp" role="region" aria-label="Compare packages">
              <table>
                <thead><tr><th scope="col">Included</th>{list.map((t) => <th key={t.id} scope="col">{t.name}<small>{t.from ? `from ${usd(t.from)}` : 'Custom quote'}</small></th>)}</tr></thead>
                <tbody>
                  <tr><th scope="row">Timeline</th>{list.map((t) => <td key={t.id}>{t.weeks}</td>)}</tr>
                  {rows.map((r) => <tr key={r}><th scope="row">{r}</th>{list.map((t) => <td key={t.id}>{(t.includes || []).includes(r) ? <span className="r3-yes" aria-label="Included">✓</span> : <span className="r3-no" aria-label="Not included">·</span>}</td>)}</tr>)}
                </tbody>
              </table>
              <CarePlansSection variant="light" />
              <CustomScopeCard />
            </div>
          )}
        </div>
      </section>

      <section className="r3-sec r3-light r3-addons" id="addons">
        <div className="r3-wrap">
          <Kicker n="03" light>Add-ons</Kicker>
          <h2 className="r3-h2" data-r>Extras, <em>priced up front.</em></h2>
          <ul className="r3-addon-list ax-extras-grid-3">
            {ADDONS.map((a, i) => {
              const meta = EXTRA_META[a.id] || { scope: 'Scoped cleanly into your build.', tag: 'Fixed price' };
              return (
                <li key={a.id} data-r style={{ ['--i' as string]: i % 3 }}>
                  <div className="ax-extra-top">
                    <span className="ax-extra-tag">{meta.tag}</span>
                    <b>{a.per === 'percent' ? `+${Math.round(a.unit * 100)}%` : `${usd(a.unit)}${a.per === 'page' ? ' / page' : a.per === 'scene' ? ' / scene' : ''}`}</b>
                  </div>
                  <span className="ax-extra-title">{a.label}</span>
                  <p className="ax-extra-desc">{meta.scope}</p>
                </li>
              );
            })}
            <li data-r style={{ ['--i' as string]: 1 }}>
              <div className="ax-extra-top">
                <span className="ax-extra-tag">1–2 days</span>
                <b>$250</b>
              </div>
              <span className="ax-extra-title">Technical SEO &amp; analytics</span>
              <p className="ax-extra-desc">Schema, OG previews, sitemap &amp; privacy-friendly analytics.</p>
            </li>
            <li className="r3-addon-more" data-r style={{ ['--i' as string]: 2 }}>
              <div className="ax-extra-top">
                <span className="ax-extra-tag">Tailored</span>
                <b>Custom quote</b>
              </div>
              <span className="ax-extra-title">Something else?</span>
              <p className="ax-extra-desc">API integrations, calculators, or custom workflows priced up front.</p>
            </li>
          </ul>
        </div>
      </section>
      <PixelBand dir="out" />

      <section className="r3-endcta">
        <div className="r3-wrap r3-endcta-in">
          <h2 className="r3-h2">Ready to lock your scope? <em>Start your brief.</em></h2>
          <div className="r3-endcta-acts">
            <Btn href="/contact" label="Start brief & checkout" variant="solid" size="lg" arrow cursor="Go" />
            <Btn href="/faq" label="Read the FAQ" variant="ghost" size="lg" />
          </div>
        </div>
      </section>
    </div>
  );
};

export default PricingPage;


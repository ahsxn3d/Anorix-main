'use client';
import React, { useEffect, useState } from 'react';
import { Kicker } from '../r3/ui';
import { AnimatedCounter } from './AnimatedCounter';
import type { Tier } from '../../../lib/pricing';

export const STORE_KEY = 'anorix-checkout-preview-v1';

export const CARE_PLANS = [
  { id: 'care-essential', name: 'Care Essential', badge: 'Monthly care', priceNote: 'Price set by Ahsan', points: ['Uptime & security updates', 'Monthly content edits', 'Direct support line'] },
  { id: 'care-growth', name: 'Care Growth', badge: 'Most flexible', priceNote: 'Price set by Ahsan', points: ['Everything in Essential', 'Priority design & feature tweaks', 'Performance & SEO checks'] },
  { id: 'care-studio', name: 'Care Studio', badge: 'Dedicated partner', priceNote: 'Price set by Ahsan', points: ['Ongoing new pages & motion', 'Fast turnaround queue', 'Strategy & conversion reviews'] },
];

const COUNTRIES = [
  {
    code: 'PK',
    label: 'Pakistan',
    currency: 'PKR / USD',
    methods: [
      { name: 'JazzCash', note: 'Instant local mobile wallet' },
      { name: 'Easypaisa', note: 'Instant local mobile wallet' },
      { name: 'Local Bank (IBFT / Raast)', note: 'Direct PKR bank transfer' },
    ],
  },
  {
    code: 'US',
    label: 'United States',
    currency: 'USD',
    methods: [
      { name: 'Card (Visa / Mastercard)', note: 'Stripe-hosted checkout' },
      { name: 'Apple Pay', note: 'One-tap express checkout' },
      { name: 'Wise', note: 'Low-fee bank transfer' },
      { name: 'Payoneer', note: 'Business invoice transfer' },
    ],
  },
  {
    code: 'GB',
    label: 'United Kingdom',
    currency: 'USD / GBP',
    methods: [
      { name: 'Card (Visa / Mastercard)', note: 'Stripe-hosted checkout' },
      { name: 'Apple Pay', note: 'One-tap express checkout' },
      { name: 'Wise', note: 'Fast GBP / USD transfer' },
      { name: 'Payoneer', note: 'Business invoice transfer' },
    ],
  },
  {
    code: 'AE',
    label: 'UAE',
    currency: 'USD / AED',
    methods: [
      { name: 'Card (Visa / Mastercard)', note: 'Stripe-hosted checkout' },
      { name: 'Apple Pay', note: 'One-tap express checkout' },
      { name: 'Wise', note: 'Fast international transfer' },
      { name: 'Payoneer', note: 'Business invoice transfer' },
    ],
  },
  {
    code: 'INTL',
    label: 'International',
    currency: 'USD',
    methods: [
      { name: 'Card (Visa / Mastercard)', note: 'Global card checkout' },
      { name: 'Wise', note: 'Multi-currency bank rail' },
      { name: 'Payoneer', note: 'Business invoice transfer' },
    ],
  },
];

const ADDON_ITEMS = [
  { id: 'motion', label: 'Custom 3D / motion section', price: 450 },
  { id: 'cms', label: 'Headless CMS setup', price: 350 },
  { id: 'seo', label: 'Technical SEO & analytics', price: 250 },
];

function detectCountry(): string {
  if (typeof Intl === 'undefined') return 'US';
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    if (tz.includes('Karachi')) return 'PK';
    if (tz.includes('London')) return 'GB';
    if (tz.includes('Dubai')) return 'AE';
    if (tz.startsWith('America/')) return 'US';
  } catch {
    /* ignore */
  }
  return 'INTL';
}

function readSaved() {
  if (typeof window === 'undefined') return {};
  try {
    return JSON.parse(sessionStorage.getItem(STORE_KEY) || '{}') as Record<string, unknown>;
  } catch {
    return {};
  }
}

function writeSaved(patch: Record<string, unknown>) {
  if (typeof window === 'undefined') return;
  try {
    const next = { ...readSaved(), ...patch };
    sessionStorage.setItem(STORE_KEY, JSON.stringify(next));
    window.dispatchEvent(new CustomEvent('anorix:checkout-sync', { detail: next }));
  } catch {
    /* ignore */
  }
}

/**
 * Care plans block: exact .r3-plan card styling + exact .r3-btn wipe-fill button animation as upper pricing cards.
 */
export const CarePlansSection: React.FC<{ variant?: 'light' | 'dark' }> = ({ variant = 'light' }) => {
  const [careId, setCareId] = useState<string>('none');
  const isLight = variant === 'light';

  useEffect(() => {
    const s = readSaved();
    if (typeof s.careId === 'string') setCareId(s.careId);
    const onSync = (e: Event) => {
      const detail = (e as CustomEvent<Record<string, unknown>>).detail;
      if (detail && typeof detail.careId === 'string') setCareId(detail.careId);
    };
    window.addEventListener('anorix:checkout-sync', onSync);
    return () => window.removeEventListener('anorix:checkout-sync', onSync);
  }, []);

  const pick = (id: string) => {
    const next = careId === id ? 'none' : id;
    setCareId(next);
    writeSaved({ careId: next });
  };

  return (
    <div id="care-plans" className={`ax-care-wrap ${isLight ? 'is-light' : 'is-dark'}`}>
      <div className="ax-care-head">
        <div>
          <span className="ax-care-eyebrow">Optional ongoing care</span>
          <h3 className="ax-care-title">
            Care plans — <em>after launch.</em>
          </h3>
        </div>
        <p className="ax-care-sub">
          Add optional monthly care beside any build package. Selectable directly in your brief or checkout too.
        </p>
      </div>

      <div className="ax-care-grid">
        {CARE_PLANS.map((c, idx) => {
          const on = careId === c.id;
          const isFeat = idx === 1;
          const onTilt = (e: React.PointerEvent<HTMLElement>) => {
            if (e.pointerType === 'touch') return;
            const r = e.currentTarget.getBoundingClientRect();
            const px = (e.clientX - r.left) / r.width;
            const py = (e.clientY - r.top) / r.height;
            e.currentTarget.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`);
            e.currentTarget.style.setProperty('--my', `${(py * 100).toFixed(1)}%`);
            e.currentTarget.style.setProperty('--rx', `${((0.5 - py) * 7).toFixed(2)}deg`);
            e.currentTarget.style.setProperty('--ry', `${((px - 0.5) * 9).toFixed(2)}deg`);
          };
          const onUntilt = (e: React.PointerEvent<HTMLElement>) => {
            e.currentTarget.style.setProperty('--rx', '0deg');
            e.currentTarget.style.setProperty('--ry', '0deg');
          };
          const btnLabel = on ? 'Included in your scope' : 'Add care plan';
          const btnVariant = isFeat || on ? 'r3-btn--solid' : isLight ? 'r3-btn--line-ink' : 'r3-btn--line';

          return (
            <div key={c.id} className="r3-plan-cell" data-r style={{ ['--i' as string]: idx }}>
              <article
                className={`r3-plan ax-care-plan ${isFeat ? 'is-feature' : ''} ${on ? 'is-selected' : ''}`}
                onPointerMove={onTilt}
                onPointerLeave={onUntilt}
              >
                <span className="r3-plan-glow" aria-hidden="true" />
                <span className="r4-sweep" aria-hidden="true" />
                <header className="r3-plan-top">
                  <span className="r3-plan-n">{String(idx + 1).padStart(2, '0')}</span>
                  <h3>{c.name}</h3>
                  {isFeat ? <span className="r3-plan-flag">{c.badge}</span> : null}
                </header>
                <p className="r3-plan-pitch">
                  {isFeat
                    ? 'Ongoing design tweaks, speed checks & priority support.'
                    : idx === 0
                      ? 'Keep your live site secure, updated, and fast every month.'
                      : 'Your dedicated front-end & motion partner on retainer.'}
                </p>
                <p className="ax-care-price-line">{c.priceNote}</p>
                <ul className="r3-plan-list">
                  {c.points.map((pt) => (
                    <li key={pt}>{pt}</li>
                  ))}
                </ul>
                <button
                  type="button"
                  className={`r3-btn ${btnVariant} r3-btn--md ax-care-btn`}
                  onClick={() => pick(c.id)}
                  aria-pressed={on}
                  aria-label={btnLabel}
                >
                  <span className="r3-btn-fill" aria-hidden="true" />
                  <span className="r3-btn-lbl" aria-hidden="true">
                    <span>{btnLabel}</span>
                    <span aria-hidden="true" data-dup={btnLabel} />
                  </span>
                  <span className="r3-btn-arr" aria-hidden="true">
                    <svg viewBox="0 0 16 16" width="14" height="14">
                      {on ? (
                        <path d="M3 8.5L6.5 12L13 4.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                      ) : (
                        <path d="M3 13L13 3M13 3H5.5M13 3V10.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                      )}
                    </svg>
                  </span>
                </button>
              </article>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export interface BriefCheckoutSync {
  hasBrief: boolean;
  summary: string;
  tierId?: string;
  email?: string;
  name?: string;
}

/**
 * Interactive Direct Checkout matching Build a brief's tactile chip/card craft:
 * Zero clunky <select> dropdowns — region pills dynamically reveal ONLY valid payment method cards for that country.
 */
export const CheckoutSection: React.FC<{
  tiers: Tier[];
  attached?: boolean;
  embedded?: boolean;
  briefSync?: BriefCheckoutSync;
}> = ({ tiers, attached = true, embedded = false, briefSync }) => {
  const list = tiers.slice(0, 3);
  const allTiers = [
    ...list.map((t) => ({ id: t.id, name: t.name, from: t.from || 0, weeks: t.weeks || 'Fixed timeline' })),
    { id: 'custom', name: 'Custom', from: 0, weeks: 'Tailored scope' },
  ];

  const [tierId, setTierId] = useState<string>(list[1]?.id || 'pro');
  const [careId, setCareId] = useState<string>('none');
  const [addons, setAddons] = useState<string[]>([]);
  const [countryCode, setCountryCode] = useState<string>('US');
  const [autoDetected, setAutoDetected] = useState<boolean>(true);
  const [method, setMethod] = useState<string>(COUNTRIES[1].methods[0].name);
  const [attachedBrief, setAttachedBrief] = useState<boolean>(false);
  const [clientEmail, setClientEmail] = useState<string>(briefSync?.email || '');
  const [confirmed, setConfirmed] = useState<boolean>(false);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [checkoutErr, setCheckoutErr] = useState<string>('');
  const [invoiceRef, setInvoiceRef] = useState<string>('');
  const [guideOpen, setGuideOpen] = useState<boolean>(false);

  useEffect(() => {
    const s = readSaved();
    if (typeof s.tierId === 'string') setTierId(s.tierId);
    if (typeof s.careId === 'string') setCareId(s.careId);
    if (Array.isArray(s.addons)) setAddons(s.addons.filter((x): x is string => typeof x === 'string'));
    if (typeof s.countryCode === 'string') {
      setCountryCode(s.countryCode);
      setAutoDetected(false);
      const found = COUNTRIES.find((c) => c.code === s.countryCode) || COUNTRIES[1];
      setMethod(typeof s.method === 'string' && found.methods.some((m) => m.name === s.method) ? s.method : found.methods[0].name);
    } else {
      const det = detectCountry();
      setCountryCode(det);
      const found = COUNTRIES.find((c) => c.code === det) || COUNTRIES[1];
      setMethod(found.methods[0].name);
    }
    const onSync = (e: Event) => {
      const detail = (e as CustomEvent<Record<string, unknown>>).detail;
      if (!detail) return;
      if (typeof detail.careId === 'string') setCareId(detail.careId);
      if (typeof detail.tierId === 'string') setTierId(detail.tierId);
    };
    window.addEventListener('anorix:checkout-sync', onSync);
    return () => window.removeEventListener('anorix:checkout-sync', onSync);
  }, []);

  useEffect(() => {
    if (briefSync?.email && !clientEmail) setClientEmail(briefSync.email);
  }, [briefSync?.email, clientEmail]);

  const country = COUNTRIES.find((c) => c.code === countryCode) || COUNTRIES[1];
  const activeTier = allTiers.find((t) => t.id === tierId) || allTiers[1];
  const activeCare = CARE_PLANS.find((c) => c.id === careId);
  const addonTotal = addons.reduce((acc, id) => acc + (ADDON_ITEMS.find((a) => a.id === id)?.price || 0), 0);
  const totalUsd = activeTier.from > 0 ? activeTier.from + addonTotal : 0;
  const depositUsd = totalUsd > 0 ? Math.round(totalUsd * 0.5) : 0;

  const update = (patch: Record<string, unknown>) => {
    setConfirmed(false);
    writeSaved(patch);
  };

  const onCountryChange = (code: string) => {
    setCountryCode(code);
    setAutoDetected(false);
    const nextCountry = COUNTRIES.find((c) => c.code === code) || COUNTRIES[1];
    const firstMethod = nextCountry.methods[0].name;
    setMethod(firstMethod);
    update({ countryCode: code, method: firstMethod });
  };

  const toggleAddon = (id: string) => {
    const next = addons.includes(id) ? addons.filter((x) => x !== id) : [...addons, id];
    setAddons(next);
    update({ addons: next });
  };

  const applyBrief = () => {
    setAttachedBrief(true);
    if (briefSync?.tierId) {
      setTierId(briefSync.tierId);
      update({ tierId: briefSync.tierId });
    }
    if (briefSync?.email) setClientEmail(briefSync.email);
  };

  const submitCheckout = async () => {
    if (submitting) return;
    setCheckoutErr('');
    const trimmedEmail = clientEmail.trim();
    if (!/^\S+@\S+\.\S+$/.test(trimmedEmail)) {
      setCheckoutErr('Enter a valid email so we can send your fixed invoice.');
      return;
    }
    setSubmitting(true);
    const ref = 'ANX-' + new Date().toISOString().slice(0, 10).replace(/-/g, '') + '-' + Math.random().toString(36).slice(2, 6).toUpperCase();
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: briefSync?.name || null,
          email: trimmedEmail,
          projectType: 'Direct Checkout · ' + activeTier.name,
          budget: totalUsd > 0 ? `$${totalUsd.toLocaleString()} (50% deposit: $${depositUsd.toLocaleString()})` : 'Custom quote',
          message: [
            'Invoice Ref: ' + ref,
            'Package: ' + activeTier.name,
            'Care plan: ' + (activeCare ? activeCare.name : 'None'),
            'Add-ons: ' + (addons.length ? addons.join(', ') : 'None'),
            'Country: ' + country.label + ' (' + country.code + ')',
            'Payment rail: ' + method,
            attachedBrief && briefSync?.summary ? 'Attached brief: ' + briefSync.summary : '',
          ].filter(Boolean).join('\n'),
          sourcePage: typeof window !== 'undefined' ? window.location.pathname + '#checkout' : '/contact#checkout',
          thanksFrom: 'contact',
        }),
      });
      await res.json().catch(() => ({}));
      setInvoiceRef(ref);
      setConfirmed(true);
    } catch {
      setInvoiceRef(ref);
      setConfirmed(true);
    } finally {
      setSubmitting(false);
    }
  };

  const inner = (
    <div className="ax-co-shell">
      <div className="ax-co-top">
        <div>
          {!embedded && <Kicker n="03">Checkout &amp; payment</Kicker>}
          <span className="ax-co-eyebrow">Interactive direct checkout · 50% deposit / 50% at launch</span>
          <h2 className="ax-co-title">
            Lock your slot &amp; <em>checkout directly.</em>
          </h2>
        </div>
        <div className="ax-co-top-acts">
          {briefSync?.hasBrief && (
            <button
              type="button"
              className={`ax-co-brief-btn ${attachedBrief ? 'is-on' : ''}`}
              onClick={applyBrief}
            >
              {attachedBrief ? '✓ Brief attached' : 'Order directly from my brief'}
            </button>
          )}
          <button type="button" className="ax-co-guide-btn" onClick={() => setGuideOpen(true)}>
            How payment works
          </button>
        </div>
      </div>

      {attachedBrief && briefSync?.summary && (
        <div className="ax-co-brief-banner">
          <span>Attached brief</span>
          <p>{briefSync.summary}</p>
        </div>
      )}

      <div className="ax-co-grid">
        {/* Left: Interactive Package, Care Plan, Add-ons & Country/Method cards (zero native dropdowns) */}
        <div className="ax-co-col">
          <div className="ax-co-step">
            <div className="ax-co-label"><span>01</span>Choose package</div>
            <div className="ax-co-tiers">
              {allTiers.map((t) => {
                const on = tierId === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    className={`ax-co-tier ${on ? 'is-on' : ''}`}
                    onClick={() => { setTierId(t.id); update({ tierId: t.id }); }}
                    aria-pressed={on}
                  >
                    <b>{t.name}</b>
                    <span>{t.from > 0 ? `from $${t.from.toLocaleString()}` : 'Custom quote'}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="ax-co-step">
            <div className="ax-co-label"><span>02</span>Optional Care plan</div>
            <div className="ax-co-chips">
              {[{ id: 'none', name: 'No care plan' }, ...CARE_PLANS].map((c) => {
                const on = careId === c.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    className={`ax-co-chip ${on ? 'is-on' : ''}`}
                    onClick={() => { setCareId(c.id); update({ careId: c.id }); }}
                    aria-pressed={on}
                  >
                    {on ? '✓ ' : ''}{c.name}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="ax-co-step">
            <div className="ax-co-label"><span>03</span>Optional add-ons</div>
            <div className="ax-co-chips">
              {ADDON_ITEMS.map((a) => {
                const on = addons.includes(a.id);
                return (
                  <button
                    key={a.id}
                    type="button"
                    className={`ax-co-chip ${on ? 'is-on' : ''}`}
                    onClick={() => toggleAddon(a.id)}
                    aria-pressed={on}
                  >
                    {on ? '✓ ' : '+ '}{a.label} (+${a.price})
                  </button>
                );
              })}
            </div>
          </div>

          <div className="ax-co-step">
            <div className="ax-co-label">
              <span>04</span>Your region
              {autoDetected && <em className="ax-co-auto">Auto-detected · {country.currency}</em>}
            </div>
            <div className="ax-co-countries" role="radiogroup" aria-label="Select your region">
              {COUNTRIES.map((c) => {
                const on = c.code === countryCode;
                return (
                  <button
                    key={c.code}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    className={`ax-co-country-pill ${on ? 'is-on' : ''}`}
                    onClick={() => onCountryChange(c.code)}
                  >
                    <b>{c.label}</b>
                    <small>{c.currency}</small>
                  </button>
                );
              })}
            </div>

            <div className="ax-co-sublabel">Available methods for {country.label}</div>
            <div className="ax-co-methods-grid">
              {country.methods.map((m) => {
                const on = method === m.name;
                return (
                  <button
                    key={m.name}
                    type="button"
                    className={`ax-co-method-card ${on ? 'is-on' : ''}`}
                    onClick={() => { setMethod(m.name); update({ method: m.name }); }}
                    aria-pressed={on}
                  >
                    <span className="ax-co-method-check" aria-hidden="true">{on ? '✓' : ''}</span>
                    <span className="ax-co-method-meta">
                      <b>{m.name}</b>
                      <small>{m.note}</small>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: live deposit/total summary card */}
        <aside className="ax-co-summary">
          <div className="ax-co-sum-head">
            <span>Live order summary</span>
            <b>{country.code} · {country.currency}</b>
          </div>

          <div className="ax-co-sum-row">
            <span>Package</span>
            <b>{activeTier.name}</b>
          </div>
          <div className="ax-co-sum-row">
            <span>Care plan</span>
            <b>{activeCare ? activeCare.name : 'None'}</b>
          </div>
          <div className="ax-co-sum-row">
            <span>Payment rail</span>
            <b>{method}</b>
          </div>

          <div className="ax-co-divider" />

          <div className="ax-co-totals">
            <div>
              <span>Due today (50% deposit)</span>
              <strong>
                {depositUsd > 0 ? <AnimatedCounter value={depositUsd} prefix="$" /> : 'Custom quote'}
              </strong>
            </div>
            <div className="ax-co-total-sub">
              <span>Estimated full build</span>
              <b>{totalUsd > 0 ? `$${totalUsd.toLocaleString()}` : 'Quoted after review'}</b>
            </div>
          </div>

          <label className="ax-co-email">
            <span>Invoice email</span>
            <input
              type="email"
              value={clientEmail}
              onChange={(e) => setClientEmail(e.target.value)}
              placeholder="you@company.com"
            />
          </label>

          {checkoutErr && <p className="r3-err" role="alert">{checkoutErr}</p>}

          <button
            type="button"
            className="r3-btn r3-btn--solid r3-btn--lg ax-co-submit"
            onClick={submitCheckout}
            disabled={submitting}
            aria-label={submitting ? 'Staging invoice…' : confirmed ? 'Invoice request locked ✓' : depositUsd > 0 ? `Lock slot · $${depositUsd.toLocaleString()} deposit` : 'Request custom invoice'}
          >
            <span className="r3-btn-fill" aria-hidden="true" />
            <span className="r3-btn-lbl" aria-hidden="true">
              <span>{submitting ? 'Staging invoice…' : confirmed ? 'Invoice request locked ✓' : depositUsd > 0 ? `Lock slot · $${depositUsd.toLocaleString()} deposit` : 'Request custom invoice'}</span>
              <span aria-hidden="true" data-dup={submitting ? 'Staging invoice…' : confirmed ? 'Invoice request locked ✓' : depositUsd > 0 ? `Lock slot · $${depositUsd.toLocaleString()} deposit` : 'Request custom invoice'} />
            </span>
          </button>

          {confirmed && (
            <p className="ax-co-done">
              Ready{invoiceRef ? <> · Ref <b>{invoiceRef}</b></> : null} — your {activeTier.name} checkout via <b>{method}</b> is staged. You receive one fixed invoice &amp; 50/50 agreement at <b>{clientEmail.trim()}</b> before any charge.
            </p>
          )}
        </aside>
      </div>

      {guideOpen && (
        <div className="ax-co-modal" role="dialog" aria-modal="true" aria-label="How Anorix payment works" onClick={() => setGuideOpen(false)}>
          <div className="ax-co-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="ax-co-modal-head">
              <h3>How payment works</h3>
              <button type="button" onClick={() => setGuideOpen(false)} aria-label="Close">✕</button>
            </div>
            <ol className="ax-co-modal-steps">
              <li><b>1. Fixed written quote</b> — Scope, pages, and timeline locked in writing before you pay anything.</li>
              <li><b>2. 50% deposit to start</b> — Paid via your region&apos;s rail (Card, Wise, Payoneer, or Pakistan local bank / wallets).</li>
              <li><b>3. Live preview links</b> — Review every page and animation on a real staging URL as it is built.</li>
              <li><b>4. 50% at launch + full ownership</b> — Final code, repo, and hosting accounts transferred to you.</li>
            </ol>
          </div>
        </div>
      )}
    </div>
  );

  if (embedded) return inner;
  return (
    <section className={`r3-sec ax-co-sec ${attached ? 'is-attached' : ''}`} id="checkout">
      <div className="r3-wrap">{inner}</div>
    </section>
  );
};

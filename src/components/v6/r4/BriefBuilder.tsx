'use client';
import { CARE_PLANS, STORE_KEY } from './PricingExtras';
/**
 * Brief builder / calculator: step-by-step configurator used on /pricing and
 * inside the /contact form (embed). Extends the existing UI. Totals come only
 * from the shared estimate engine (src/lib/estimate-engine.ts) and the live
 * pricing config; unset ranges show a neutral empty state.
 */
import React, { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { softNavigate } from '@/components/site/navigate';
import type { Tier } from '../../../lib/pricing';
import { Btn } from '../r3/ui';
import { formatCentsRange, type EstimateLine } from '../../../lib/estimate-engine';
import {
  SITE_TYPES, FEATURES, STACKS, DESIGN, TIMELINE, EXTRAS, INTENTS, EMPTY,
  price, summary, featureTag, extraTag, timelineTag, budgetComfortOptions, packageLabel,
  type BriefState, type Opt,
} from './brief';

const STEPS = ['Type', 'Scope', 'Features', 'Stack', 'Timing', 'Add-ons', 'Request'];

function lineText(l: EstimateLine): string {
  if (l.included) return 'Included';
  return formatCentsRange(l.minCents, l.maxCents) || 'TBD';
}

const Chip: React.FC<{ o: Opt; on: boolean; onClick: () => void; tag?: string; big?: boolean }> = ({ o, on, onClick, tag, big }) => (
  <button type="button" className={`r4-chip ${big ? 'r4-chip--big' : ''}`} data-on={on ? '1' : undefined} aria-pressed={on} onClick={onClick} data-cursor-hot>
    <i className="r4-chip-ck" aria-hidden="true" />
    <span className="r4-chip-l">{o.l}{o.s ? <small>{o.s}</small> : null}</span>
    {tag ? <em className="r4-chip-tag">{tag}</em> : null}
  </button>
);

const Range: React.FC<{ id: string; label: string; v: number; min: number; max: number; set: (n: number) => void; hint?: string }> = ({ id, label, v, min, max, set, hint }) => (
  <div className="r4-range">
    <label htmlFor={id}><span>{label}</span><b>{v}{v >= max ? '+' : ''}</b></label>
    <input id={id} type="range" min={min} max={max} value={v} onChange={(e) => set(Number(e.target.value))} style={{ ['--p' as string]: `${((v - min) / (max - min)) * 100}%` }} />
    {hint ? <small>{hint}</small> : null}
  </div>
);

type SendStatus = 'idle' | 'sending' | 'sent' | 'error';

export const BriefBuilder: React.FC<{
  tiers: Tier[];
  mode?: 'page' | 'embed';
  initial?: BriefState | null;
  onChange?: (b: BriefState, text: string) => void;
  afterMain?: React.ReactNode;
  dark?: boolean;
  prefillName?: string | null;
  prefillEmail?: string | null;
}> = ({ tiers, mode = 'page', initial, onChange, dark = true, prefillName, prefillEmail , afterMain }) => {
  const router = useRouter();
  const [b, setB] = useState<BriefState>(() => {
    const base = initial || EMPTY;
    return {
      ...EMPTY,
      ...base,
      name: base.name || prefillName || '',
      email: base.email || prefillEmail || '',
    };
  });
  const [step, setStep] = useState(0);
  const [dirn, setDirn] = useState(1);
  const [send, setSend] = useState<SendStatus>('idle');
  const [err, setErr] = useState('');
  const [hp, setHp] = useState('');
  const [pinPath, setPinPath] = useState('');
  const [careId, setCareId] = useState<string>('none');
  useEffect(() => {
    try {
      const saved = JSON.parse(sessionStorage.getItem(STORE_KEY) || '{}');
      if (typeof saved.careId === 'string') setCareId(saved.careId);
    } catch { /* ignore */ }
    const onSync = (e: Event) => {
      const detail = (e as CustomEvent<Record<string, unknown>>).detail;
      if (detail && typeof detail.careId === 'string') setCareId(detail.careId);
    };
    window.addEventListener('anorix:checkout-sync', onSync);
    return () => window.removeEventListener('anorix:checkout-sync', onSync);
  }, []);
  const pickCare = (id: string) => {
    const next = careId === id ? 'none' : id;
    setCareId(next);
    if (next !== 'none' && !b.extras.includes('care')) tog('extras', 'care');
    if (next === 'none' && b.extras.includes('care')) tog('extras', 'care');
    try {
      const prev = JSON.parse(sessionStorage.getItem(STORE_KEY) || '{}');
      const merged = { ...prev, careId: next };
      sessionStorage.setItem(STORE_KEY, JSON.stringify(merged));
      window.dispatchEvent(new CustomEvent('anorix:checkout-sync', { detail: merged }));
    } catch { /* ignore */ }
  };
  useEffect(() => { if (initial) setB((x) => ({ ...x, ...initial, name: initial.name || x.name, email: initial.email || x.email })); }, [initial]);
  useEffect(() => {
    setB((x) => ({
      ...x,
      name: x.name || prefillName || '',
      email: x.email || prefillEmail || '',
    }));
  }, [prefillName, prefillEmail]);
  const p = useMemo(() => price(b, tiers), [b, tiers]);
  const text = useMemo(() => summary(b, tiers), [b, tiers]);
  useEffect(() => { onChange?.(b, text); }, [b, text, onChange]);
  const budgets = useMemo(() => budgetComfortOptions(tiers), [tiers]);
  const packages: Opt[] = useMemo(
    () => [
      ...tiers.map((t) => ({ v: t.id, l: t.name, s: t.weeks })),
      { v: 'custom', l: 'Custom', s: 'Scoped together' },
    ],
    [tiers],
  );

  const set = <K extends keyof BriefState>(k: K, v: BriefState[K]) => setB((x) => ({ ...x, [k]: v }));
  const tog = (k: 'feats' | 'extras', v: string) => setB((x) => ({ ...x, [k]: x[k].includes(v) ? x[k].filter((y) => y !== v) : [...x[k], v] }));
  const one = (k: 'stack' | 'design' | 'timeline' | 'budget' | 'packageId', v: string) => setB((x) => ({ ...x, [k]: x[k] === v ? '' : v }));
  const pickType = (v: string) => {
    const t = SITE_TYPES.find((s) => s.v === v);
    setB((x) => (x.type === v ? { ...x, type: '' } : { ...x, type: v, pages: t?.pages || x.pages, feats: Array.from(new Set([...(t?.suggest || []), ...x.feats])) }));
  };
  const pickIntent = (v: typeof b.intent) => setB((x) => ({ ...x, intent: x.intent === v ? '' : v }));
  const go = (n: number) => { setDirn(n > step ? 1 : -1); setStep(Math.max(0, Math.min(STEPS.length - 1, n))); };

  const done = [b.type || b.packageId, b.pages, b.feats.length, b.stack || b.design, b.timeline || b.budget, b.extras.length, b.intent].map(Boolean).filter(Boolean).length;
  const canRequest = Boolean(b.intent && b.name.trim() && b.email.trim() && (b.intent !== 'offer' || b.offerAmount.trim()));
  const requestLabel =
    send === 'sending' ? 'Sending…'
      : b.intent === 'quote' ? 'Request final quote'
        : b.intent === 'offer' ? 'Submit offer'
          : b.intent === 'estimate' ? 'Request estimate'
            : 'Choose what you want next';

  const submit = async () => {
    if (send === 'sending') return;
    setErr('');
    if (!canRequest) {
      setErr('Choose what you want next and add your name and email.');
      setSend('error');
      go(6);
      return;
    }
    setSend('sending');
    try {
      const r = await fetch('/api/estimate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: b.type || null,
          packageId: b.packageId || null,
          pages: b.pages,
          sections: b.sections,
          feats: b.feats,
          scenes: b.scenes,
          extras: b.extras,
          stack: b.stack || null,
          design: b.design || null,
          timeline: b.timeline || null,
          budget: b.budget || null,
          intent: b.intent,
          offerAmount: b.offerAmount || null,
          name: b.name.trim(),
          email: b.email.trim(),
          phone: b.phone.trim() || null,
          company: b.company.trim() || null,
          sourcePage: typeof window !== 'undefined' ? `${window.location.pathname}${window.location.hash || ''}` : null,
          website: hp,
        }),
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok || !j.success) throw new Error(j.error || 'Could not send. Try again, or email me directly.');
      const q = new URLSearchParams({ from: 'estimate' });
      if (typeof j.id === 'string' && j.id) q.set('id', j.id);
      if (typeof j.access === 'string' && j.access) q.set('t', j.access);
      softNavigate(`/thank-you?${q.toString()}`, (h) => router.push(h));
      return;
    } catch (x) {
      setErr((x as Error).message);
      setSend('error');
    }
  };

  const rangeText = formatCentsRange(p.minCents, p.maxCents);

  return (
    <div className={`r4-bb ${dark ? 'is-dark' : 'is-light'} r4-bb--${mode}`}>
      <div className="r4-bb-main">
        <div className="r4-bb-prog" style={{ ['--p' as string]: (step + 1) / STEPS.length }}>
          <span className="r4-bb-prog-bar"><i /></span>
          <ol role="tablist" aria-label="Brief steps">
            {STEPS.map((s, i) => (
              <li key={s}><button type="button" role="tab" aria-selected={i === step} data-on={i === step ? '1' : undefined} data-done={i < step ? '1' : undefined} onClick={() => go(i)}><span>{String(i + 1).padStart(2, '0')}</span>{s}</button></li>
            ))}
          </ol>
        </div>

        <div className="r4-bb-stage">
          <div key={step} className="r4-bb-step" style={{ ['--dir' as string]: dirn }} role="tabpanel">
            {step === 0 && (<>
              <h3 className="r4-bb-q">What are we building?</h3>
              <p className="r4-bb-hint">Pick the closest type. I pre-select the usual features, you can change them.</p>
              <div className="r4-chips r4-chips--grid">{SITE_TYPES.map((o) => <Chip key={o.v} o={o} big on={b.type === o.v} onClick={() => pickType(o.v)} />)}</div>
              <p className="r4-bb-label">Starting package</p>
              <p className="r4-bb-hint r4-bb-hint--tight">Optional. Names come from the live package list. You can leave this open if you are not sure.</p>
              <div className="r4-chips">{packages.map((o) => <Chip key={o.v} o={o} on={b.packageId === o.v} onClick={() => one('packageId', o.v)} />)}</div>
              <p className="r4-bb-label">Monthly care plan (optional)</p>
              <p className="r4-bb-hint r4-bb-hint--tight">Include ongoing updates, tweaks &amp; priority support right in your brief and checkout.</p>
              <div className="r4-chips">
                {CARE_PLANS.map((c) => (
                  <Chip key={c.id} o={{ v: c.id, l: c.name, s: c.badge }} on={careId === c.id} onClick={() => pickCare(c.id)} />
                ))}
              </div>
            </>)}
            {step === 1 && (<>
              <h3 className="r4-bb-q">How big is it?</h3>
              <p className="r4-bb-hint">Rough is fine. Extra pages past the package are added to the range once pricing is set.</p>
              <div className="r4-ranges">
                <Range id="bb-pages" label="Pages or screens" v={b.pages} min={1} max={30} set={(n) => set('pages', n)} />
                <Range id="bb-sec" label="Sections / tabs per page" v={b.sections} min={1} max={15} set={(n) => set('sections', n)} hint="No extra cost, it helps me plan the design." />
              </div>
            </>)}
            {step === 2 && (<>
              <h3 className="r4-bb-q">What should it do?</h3>
              <p className="r4-bb-hint">Included items stay in the package. Anything else is TBD until pricing is set, then the range updates here.</p>
              <div className="r4-chips">{FEATURES.map((f) => <Chip key={f.v} o={f} on={b.feats.includes(f.v)} onClick={() => tog('feats', f.v)} tag={featureTag(f)} />)}</div>
              {b.feats.includes('3d') ? (
                <div className="r4-stepper">
                  <span>Live 3D scenes</span>
                  <button type="button" onClick={() => set('scenes', Math.max(1, b.scenes - 1))} aria-label="Fewer scenes">−</button>
                  <b aria-live="polite">{b.scenes}</b>
                  <button type="button" onClick={() => set('scenes', Math.min(6, b.scenes + 1))} aria-label="More scenes">+</button>
                </div>
              ) : null}
            </>)}
            {step === 3 && (<>
              <h3 className="r4-bb-q">Stack and look</h3>
              <p className="r4-bb-label">Stack</p>
              <div className="r4-chips">{STACKS.map((o) => <Chip key={o.v} o={o} on={b.stack === o.v} onClick={() => one('stack', o.v)} tag={o.v === 'next' || o.v === 'any' ? undefined : 'TBD'} />)}</div>
              <p className="r4-bb-label">Design level</p>
              <div className="r4-chips">{DESIGN.map((o) => <Chip key={o.v} o={o} on={b.design === o.v} onClick={() => one('design', o.v)} tag={o.v === 'signature' ? 'TBD' : undefined} />)}</div>
            </>)}
            {step === 4 && (<>
              <h3 className="r4-bb-q">Timeline and budget</h3>
              <p className="r4-bb-label">Timeline</p>
              <div className="r4-chips">{TIMELINE.map((o) => <Chip key={o.v} o={o} on={b.timeline === o.v} onClick={() => one('timeline', o.v)} tag={timelineTag(o.v)} />)}</div>
              <p className="r4-bb-label">Your budget comfort</p>
              <div className="r4-chips">{budgets.map((o) => <Chip key={o.v} o={o} on={b.budget === o.v} onClick={() => one('budget', o.v)} />)}</div>
            </>)}
            {step === 5 && (<>
              <h3 className="r4-bb-q">Anything extra?</h3>
              <p className="r4-bb-hint">Optional add-ons. They are quoted in the range once pricing is set, or marked TBD until then.</p>
              <div className="r4-chips">{EXTRAS.map((o) => <Chip key={o.v} o={o} on={b.extras.includes(o.v)} onClick={() => tog('extras', o.v)} tag={extraTag(o.v)} />)}</div>
            </>)}
            {step === 6 && (<>
              <h3 className="r4-bb-q">What do you want next?</h3>
              <p className="r4-bb-hint">Walk through the brief first, then pick how you want me to reply.</p>
              <div className="r4-intents" role="radiogroup" aria-label="What you want next">
                {INTENTS.map((o) => (
                  <button
                    key={o.v}
                    type="button"
                    className="r4-intent"
                    role="radio"
                    aria-checked={b.intent === o.v}
                    data-on={b.intent === o.v ? '1' : undefined}
                    onClick={() => pickIntent(o.v)}
                    data-cursor-hot
                  >
                    <i className="r4-chip-ck" aria-hidden="true" />
                    <span className="r4-chip-l">{o.l}<small>{o.hint}</small></span>
                  </button>
                ))}
              </div>
              {b.intent === 'offer' ? (
                <div className="r4-bb-offer">
                  <label htmlFor="bb-offer">Your offer</label>
                  <input
                    id="bb-offer"
                    inputMode="decimal"
                    autoComplete="off"
                    placeholder="Your number, in USD"
                    value={b.offerAmount}
                    onChange={(e) => set('offerAmount', e.target.value)}
                  />
                </div>
              ) : null}
              <div className="r4-bb-contact">
                <p className="r4-bb-label">How we reach you</p>
                <div className="r4-bb-fields">
                  <div className="r4-bb-field">
                    <label htmlFor="bb-name">Name</label>
                    <input id="bb-name" autoComplete="name" value={b.name} onChange={(e) => set('name', e.target.value)} placeholder="Your name" />
                  </div>
                  <div className="r4-bb-field">
                    <label htmlFor="bb-email">Email</label>
                    <input id="bb-email" type="email" autoComplete="email" value={b.email} onChange={(e) => set('email', e.target.value)} placeholder="you@company.com" required />
                  </div>
                  <div className="r4-bb-field">
                    <label htmlFor="bb-phone">Phone <span>(optional)</span></label>
                    <input id="bb-phone" autoComplete="tel" value={b.phone} onChange={(e) => set('phone', e.target.value)} placeholder="WhatsApp or call" />
                  </div>
                  <div className="r4-bb-field">
                    <label htmlFor="bb-company">Company <span>(optional)</span></label>
                    <input id="bb-company" autoComplete="organization" value={b.company} onChange={(e) => set('company', e.target.value)} placeholder="Studio or brand" />
                  </div>
                </div>
                <div className="r4-bb-hp" aria-hidden="true">
                  <label htmlFor="bb-website">Website</label>
                  <input id="bb-website" tabIndex={-1} autoComplete="off" value={hp} onChange={(e) => setHp(e.target.value)} />
                </div>
              </div>
            </>)}
          </div>
        </div>

        <div className="r4-bb-nav">
          <button type="button" className="r4-bb-back" onClick={() => go(step - 1)} disabled={step === 0}>Back</button>
          <span className="r4-bb-count">{done} / {STEPS.length} answered</span>
          {step < STEPS.length - 1
            ? <button type="button" className="r4-bb-next" onClick={() => go(step + 1)} data-cursor-hot>Next: {STEPS[step + 1]}</button>
            : <span className="r4-bb-fin">Pick how I should reply</span>}
        </div>
      </div>

      {afterMain}
      <aside className="r4-bb-rcpt" aria-live="polite">
        {send === 'sent' ? (
          <div className="r4-bb-success" role="status">
            <p className="r4-bb-rcpt-h"><span>Request sent</span><span>New</span></p>
            <h3 className="r4-bb-success-title">Got it{b.name.trim() ? `, ${b.name.trim().split(' ')[0]}` : ''}.</h3>
            <p className="r4-bb-hint">Your brief is in. I will reply to <b>{b.email.trim()}</b>. This is an estimate until I send a fixed quote.</p>
            {pinPath ? (
              <p className="r4-bb-pin">
                Pinned estimate: <a href={pinPath}>{typeof window !== 'undefined' ? `${window.location.origin}${pinPath}` : pinPath}</a>
              </p>
            ) : null}
            <Btn type="button" label="Send another" variant="ghost" size="sm" onClick={() => { setSend('idle'); setPinPath(''); setErr(''); }} />
          </div>
        ) : (
          <>
            <p className="r4-bb-rcpt-h">
              <span>Estimate range</span>
              <span>{b.packageId ? packageLabel(b.packageId, tiers) : p.suggestedPackage}</span>
            </p>
            {p.ready && rangeText ? (
              <p className="r4-bb-total"><small>about</small><b key={rangeText}>{rangeText}</b></p>
            ) : (
              <p className="r4-bb-total r4-bb-total--empty"><span>{p.emptyCopy}</span></p>
            )}
            {p.partial && p.ready ? <p className="r4-bb-partial">Partial — some selected lines are still TBD and are not in this range.</p> : null}
            <ul className="r4-bb-lines">
              {p.recap.map((r) => (
                <li key={r.label} className="is-recap">
                  <span>{r.label}</span>
                  <span>{r.value}</span>
                </li>
              ))}
              {p.lines.map((l) => {
                const amount = lineText(l);
                return (
                  <li key={l.id} className={amount === 'TBD' ? 'is-tbd' : undefined}>
                    <span>{l.label}</span>
                    <span>{amount}</span>
                  </li>
                );
              })}
            </ul>
            {b.intent === 'offer' && b.offerAmount.trim() ? (
              <p className="r4-bb-offer-readout">Your offer <b>{b.offerAmount.trim()}</b></p>
            ) : null}
            <p className="r4-bb-fine">Ranges only, never a checkout price. The fixed quote comes after a short call, and I can raise, discount, or match this estimate then.</p>
            <div className="r4-bb-send-wrap">
              <Btn
                type="button"
                label={requestLabel}
                variant="solid"
                size="lg"
                arrow
                disabled={!canRequest || send === 'sending'}
                className="r4-bb-send"
                onClick={submit}
              />
              {err ? <p className="r4-bb-wire" role="alert">{err}</p> : (
                <p className="r4-bb-wire">{canRequest
                  ? (send === 'sending' ? 'Saving your request…' : 'I will pin this estimate with a link you can come back to.')
                  : 'Choose what you want next and add your name and email.'}</p>
              )}
            </div>
          </>
        )}
      </aside>
    </div>
  );
};


'use client';
/**
 * Contact / start a project: Unified workspace with animated tabs for
 * "Build a brief" and "Direct checkout" (immediately usable without gating,
 * plus one-click brief handoff into xAI-style auto-detect checkout).
 */
import React, { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { softNavigate } from '@/components/site/navigate';
import type { PublicConfig } from '@/lib/cms-types';
import { Split, Btn, Kicker } from '../components/v6/r3/ui';
import { tilt, untilt } from '../components/v6/r3/Home';
import { BriefBuilder } from '../components/v6/r4/BriefBuilder';
import { PlaneSend, PLANE_MS, type PlanePhase } from '../components/v6/r3/PlaneSend';
import { sfx } from '@/lib/sfx';
import { EMPTY, SITE_TYPES, BUDGET, decode, type BriefState } from '../components/v6/r4/brief';
import { TIERS } from '../lib/pricing';
import { PixelBand } from '../components/home5/PixelBand';
import { CheckoutSection, type BriefCheckoutSync } from '../components/v6/r4/PricingExtras';
import { ScrollPhaseRail, CONTACT_PHASES } from '../components/site/ScrollPhaseRail';
import { MailLink, mailParts } from '../components/site/MailLink';
import '../components/home5/home5.css';

const BUDGETS = [
  { v: 'standard', l: 'Standard', s: 'from $1,000' },
  { v: 'pro', l: 'Pro', s: 'from $3,000' },
  { v: 'premium', l: 'Premium', s: 'from $7,000' },
  { v: 'custom', l: 'Custom', s: 'TBD, contact us' },
  { v: 'unsure', l: 'Not sure', s: "Let's talk" },
];

type State = 'idle' | 'sending' | 'sent' | 'error';
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

export const ContactPage: React.FC<{ site?: PublicConfig; prefillName?: string | null; prefillEmail?: string | null; [key: string]: unknown }> = ({ site, prefillName, prefillEmail }) => {
  const router = useRouter();
  const CHANNELS = site?.socialLinks?.length
    ? site.socialLinks.map((l) => ({ k: l.label, v: l.label === 'X' ? '@Ahsanwebdesign' : l.label === 'Fiverr' ? 'ahsxn_dev' : l.label === 'Dribbble' ? 'ahsxn_dev' : l.url, href: l.url }))
    : [
        { k: 'Fiverr', v: 'ahsxn_dev', href: 'https://www.fiverr.com/ahsxn_dev' },
        { k: 'Dribbble', v: 'ahsxn_dev', href: 'https://dribbble.com/ahsxn_dev' },
        { k: 'X', v: '@Ahsanwebdesign', href: 'https://x.com/Ahsanwebdesign' },
      ];

  const [tab, setTab] = useState<'brief' | 'checkout'>('brief');
  const [name, setName] = useState(prefillName || '');
  const [email, setEmail] = useState(prefillEmail || '');
  const [budget, setBudget] = useState('');
  const [init, setInit] = useState<BriefState | null>(null);
  const [brief, setBrief] = useState<{ b: BriefState; text: string }>({ b: EMPTY, text: '' });
  const onBrief = useCallback((b: BriefState, text: string) => setBrief({ b, text }), []);
  const [msg, setMsg] = useState('');
  const [state, setState] = useState<State>('idle');
  const [err, setErr] = useState('');
  const [note, setNote] = useState('');
  const [copied, setCopied] = useState(false);
  const [website, setWebsite] = useState('');

  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    if (q.get('tab') === 'checkout' || window.location.hash === '#checkout') setTab('checkout');
    const pkg = q.get('package') || q.get('plan');
    if (pkg) setBudget(pkg);
    const fromB = decode(q.get('b'));
    if (fromB) setInit(fromB);
    else if (q.get('pages') || q.get('needs') || q.get('scenes') || q.get('budget')) {
      const needs = (q.get('needs') || '').split(',').filter(Boolean);
      const sc = Number(q.get('scenes') || 0);
      const bud = Number(q.get('budget') || 0);
      setInit({
        ...EMPTY,
        pages: Math.min(30, Math.max(1, Number(q.get('pages') || 5))),
        feats: [...needs.filter((n) => ['cms', 'auth', 'pay', 'i18n'].includes(n)), ...(sc > 0 ? ['3d'] : [])],
        scenes: Math.max(1, Math.min(6, sc || 1)),
        timeline: needs.includes('rush') ? 'rush' : '',
        budget: bud ? (bud < 1000 ? 'u1' : bud < 3000 ? '1-3' : bud < 7000 ? '3-7' : '7+') : '',
      });
    }
    if (fromB) setNote('');
    const em = q.get('email');
    if (em) setEmail(em);
    const m = q.get('msg') || q.get('scope');
    if (m) setMsg(m);
    const interest = q.get('interest');
    if (interest) setMsg(`Hi Ahsan, I'd like to hear more about ${interest.replace(/-/g, ' ')}.`);
  }, []);

  const [plane, setPlane] = useState<PlanePhase>('idle');
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (state === 'sending') return;
    setErr('');
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) { setErr('Add a valid email so I can reply.'); return; }
    if (!msg.trim() && !brief.b.type) { setErr('Pick a site type in the brief or add a few words about the project.'); return; }
    setState('sending');
    try {
      const r = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim() || null,
          email: email.trim(),
          projectType: SITE_TYPES.find((t) => t.v === brief.b.type)?.l || null,
          budget: BUDGET.find((x) => x.v === brief.b.budget)?.l || (budget ? BUDGETS.find((b) => b.v === budget)?.l : null) || null,
          message: [msg.trim(), note, brief.text ? `--- Brief ---\n${brief.text}` : ''].filter(Boolean).join('\n\n'),
          sourcePage: `${window.location.pathname}${window.location.search}`,
          thanksFrom: 'contact',
          website,
        }),
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok || !j.success) throw new Error(j.error || 'Could not send. Try email instead.');
      const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (!still) { setPlane('fly'); await wait(PLANE_MS + 60); }
      setPlane('done'); await wait(1900);
      setPlane('idle');
      setState('sent');
      await wait(1400);
      const q = new URLSearchParams({ from: 'contact' });
      if (typeof j.id === 'string' && j.id) q.set('id', j.id);
      if (typeof j.token === 'string' && j.token) q.set('t', j.token);
      softNavigate(`/thank-you?${q.toString()}`, (h) => router.push(h));
      return;
    } catch (x) {
      setPlane('idle');
      sfx('send-error');
      setErr((x as Error).message);
      setState('error');
    }
  };

  const filled = [email.trim(), brief.b.type, brief.b.feats.length ? '1' : '', msg.trim()].filter(Boolean).length;
  const briefTierMap: Record<string, string> = { u1: 'standard', '1-3': 'standard', '3-7': 'pro', '7+': 'premium' };
  const briefSync: BriefCheckoutSync = {
    hasBrief: Boolean(brief.b.type || msg.trim() || budget),
    summary: [
      brief.b.type ? SITE_TYPES.find((t) => t.v === brief.b.type)?.l : null,
      brief.b.pages ? `${brief.b.pages} pages` : null,
      msg.trim() ? msg.trim().slice(0, 90) : null,
    ].filter(Boolean).join(' · '),
    tierId: briefTierMap[brief.b.budget] || (['standard', 'pro', 'premium', 'custom'].includes(budget) ? budget : undefined),
    email: email.trim() || undefined,
    name: name.trim() || undefined,
  };

  return (
    <div className="ah-page v6-page r3-page r3-contact">
      <ScrollPhaseRail phases={CONTACT_PHASES} label="Contact sections" />
      <section className="r3-phero r3-phero--short">
        <div className="ah-glow ah-glow-warm" aria-hidden="true" />
        <div className="r3-wrap">
          <p className="r3-kicker"><span>01</span><i />Start a project</p>
          <h1 className="r3-d1 r3-anim"><Split text="Let's" /> <Split text="build it." accent={['it.']} start={5} /></h1>
          <p className="r3-lead">Build your custom brief or jump straight into direct checkout — one fixed quote, zero friction.</p>
        </div>
      </section>

      <section className="r3-sec r3-ct" id="brief-section">
        <div className="r3-wrap">
          {/* Unified Workspace Switcher: Build a brief | Direct checkout */}
          <div className="ax-ct-tabs-bar" role="tablist" aria-label="Project intake mode">
            <div className="ax-ct-tabs">
              <button
                type="button"
                role="tab"
                aria-selected={tab === 'brief'}
                className={`ax-ct-tab ${tab === 'brief' ? 'is-active' : ''}`}
                onClick={() => setTab('brief')}
              >
                <span className="ax-ct-tab-n">01</span>
                <span>Build a brief</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={tab === 'checkout'}
                className={`ax-ct-tab ${tab === 'checkout' ? 'is-active' : ''}`}
                onClick={() => setTab('checkout')}
              >
                <span className="ax-ct-tab-n">02</span>
                <span>Direct checkout</span>
              </button>
              <span
                className="ax-ct-tab-pill"
                style={{ transform: tab === 'checkout' ? 'translateX(100%)' : 'translateX(0%)' }}
                aria-hidden="true"
              />
            </div>
            <p className="ax-ct-tabs-note">
              {tab === 'brief'
                ? 'Not sure on exact scope? Build a brief first or carry it straight to checkout.'
                : 'Ready to start now? Pick Standard, Pro, Premium, or Custom — or import your brief.'}
            </p>
          </div>

          <div key={tab} className="ax-ct-panel">
            {tab === 'brief' ? (
              <div className="r3-ct-grid">
                {state === 'sent' ? (
                  <div className="r3-sent r3-sent-card" onPointerMove={tilt} onPointerLeave={untilt}>
                    <span>Sent</span>
                    <h2>Got it. I&apos;ll reply soon.</h2>
                    <p>I read every brief personally and reply with a few questions or a fixed quote. If it&apos;s urgent, email <MailLink showAddress />.</p>
                    <Btn href="/" label="Back to home" variant="cream" arrow />
                  </div>
                ) : (
                  <form className="r3-form" onSubmit={submit} noValidate>
                    <label className="ah-hp" aria-hidden="true">
                      <span>Website</span>
                      <input type="text" name="website" value={website} onChange={(e) => setWebsite(e.target.value)} tabIndex={-1} autoComplete="off" />
                    </label>
                    <div className="r3-ct-prog" aria-hidden="true">
                      <span style={{ width: `${Math.min(100, filled * 25)}%` }} />
                    </div>
                    <BriefBuilder
                      tiers={TIERS}
                      mode="embed"
                      initial={init}
                      onChange={onBrief}
                      afterMain={
                        <div className="ax-ct-notes-wrap">
                          <p className="ax-ct-notes-head">Your details &amp; notes</p>
                          <div className="ax-ct-row2">
                            <label className="ax-ct-field">
                              <span>Your name</span>
                              <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Alex" autoComplete="name" />
                            </label>
                            <label className="ax-ct-field">
                              <span>Email *</span>
                              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@company.com" autoComplete="email" required />
                            </label>
                          </div>
                          <label className="ax-ct-field">
                            <span>Anything else? (links, references, rough deadline)</span>
                            <textarea rows={4} value={msg} onChange={(e) => setMsg(e.target.value)} placeholder="Tell me what you're building, or paste links you like." />
                          </label>
                        </div>
                      }
                    />
                    {err && <p className="r3-err" role="alert">{err}</p>}
                    <div className="r3-form-send">
                      <PlaneSend phase={plane}>
                        <Btn type="submit" label={state === 'sending' ? 'Sending…' : 'Send brief'} variant="solid" size="lg" arrow disabled={state === 'sending'} />
                      </PlaneSend>
                      <span className="r3-form-note">Direct to Ahsan · reply within 24h</span>
                    </div>

                    {/* Seamless handoff banner into Direct Checkout */}
                    <div className="ax-ct-handoff">
                      <div>
                        <b>Ready to lock it in right now?</b>
                        <span>Carry your brief selections straight into Direct checkout.</span>
                      </div>
                      <button
                        type="button"
                        className="ax-ct-handoff-btn"
                        onClick={() => setTab('checkout')}
                      >
                        Order directly from my brief →
                      </button>
                    </div>
                  </form>
                )}

                <aside className="r3-ct-side">
                  <p className="r3-kicker"><span>02</span><i />Direct channels</p>
                  <p className="r3-ct-side-p">Prefer a quick message instead of a form? Reach me directly anywhere below.</p>
                  <ul className="r3-ct-chan">
                    <li>
                      <MailLink>
                        <span>Email</span><b>Write to Ahsan</b>
                        <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true"><path d="M2 12L12 2M12 2H4.5M12 2V9.5" stroke="currentColor" strokeWidth="1.4" /></svg>
                      </MailLink>
                    </li>
                    {CHANNELS.map((c) => (
                      <li key={c.k}>
                        <a href={c.href} target={c.href.startsWith('http') ? '_blank' : undefined} rel="noopener noreferrer">
                          <span>{c.k}</span><b>{c.v}</b>
                          <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true"><path d="M2 12L12 2M12 2H4.5M12 2V9.5" stroke="currentColor" strokeWidth="1.4" /></svg>
                        </a>
                      </li>
                    ))}
                  </ul>
                  <button type="button" className="r3-ct-copy" onClick={() => { const { user, domain } = mailParts(); navigator.clipboard?.writeText(`${user}@${domain}`); setCopied(true); setTimeout(() => setCopied(false), 1800); }}>
                    <span>{copied ? 'Email copied' : 'Copy email'}</span>
                  </button>
                </aside>
              </div>
            ) : (
              <CheckoutSection tiers={TIERS} attached embedded briefSync={briefSync} />
            )}
          </div>
        </div>
      </section>

      <PixelBand dir="in" />
      <section className="r3-sec r3-light r4-next ax-next-showcase">
        <div className="r3-wrap">
          <div className="ax-next-head">
            <div>
              <Kicker n="02" light>What happens next</Kicker>
              <h2 className="r3-h2" data-r>From brief to <em>fixed quote.</em></h2>
            </div>
            <p className="ax-next-lead">
              Four transparent steps from your first message to a live preview link — no vague hourly estimates.
            </p>
          </div>
          <div className="ax-next-track">
            <ol className="r4-next-list ax-next-pricing-grid">
              {[
                { n: '01', eta: 'Within 24h', t: 'I read it', d: 'Every brief is read personally by Ahsan — never routed to a bot or sales team.', points: ['Direct reply from Ahsan', 'Honest scope feedback'], feature: false },
                { n: '02', eta: 'Within 48h', t: 'We align', d: 'A quick call or async thread to lock every page, animation, and edge case.', points: ['Clear page & motion map', 'Zero guesswork'], feature: false },
                { n: '03', eta: 'Before payment', t: 'Fixed quote', d: 'One clear price, 50/50 milestones, and timeline in writing before any deposit.', points: ['Fixed total in writing', '50/50 milestone split'], feature: true },
                { n: '04', eta: 'Day 1 onward', t: 'We build', d: 'Live preview links from day one so you inspect every screen before launch.', points: ['Live preview URL', 'You own the code'], feature: false },
              ].map((step, i) => (
                <li key={step.t} className="r4-cell" data-r style={{ ['--i' as string]: i }}>
                  <article
                    className={`r3-plan ax-next-plan${step.feature ? ' is-feature' : ''}`}
                    onPointerMove={tilt}
                    onPointerLeave={untilt}
                  >
                    <span className="r3-plan-glow" aria-hidden="true" />
                    <div className="r3-plan-top">
                      <span className="r3-plan-n">{step.n}</span>
                      <h3>{step.t}</h3>
                      <span className="r3-plan-flag">{step.eta}</span>
                    </div>
                    <p className="r3-plan-pitch">{step.d}</p>
                    <ul className="r3-plan-list ax-next-plan-list">
                      {step.points.map((pt) => (
                        <li key={pt}>{pt}</li>
                      ))}
                    </ul>
                  </article>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>
      <PixelBand dir="out" />
    </div>
  );
};

export default ContactPage;




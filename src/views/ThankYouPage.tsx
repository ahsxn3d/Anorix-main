'use client';
import React, { useState } from 'react';
import { Split, Btn, Kicker } from '../components/v6/r3/ui';
import { PixelBand } from '../components/home5/PixelBand';
import '../components/home5/home5.css';
import type { ThankYouRecap } from '@/lib/thank-you-recap';

export type ThankYouFrom = 'brief' | 'estimate' | 'contact' | 'default';

type Copy = {
  kicker: string;
  title: string;
  accent: string[];
  intro: string;
  steps: [string, string][];
};

const COPY: Record<ThankYouFrom, Copy> = {
  default: {
    kicker: 'Thank you',
    title: "Thanks. I've got it.",
    accent: ['it.'],
    intro: "Your message is with me. Here's what happens next.",
    steps: [
      ['I read it', 'Every message is read by me, not a bot or a sales team.'],
      ['You get a reply', "I'll write back in your inbox, and by email, with an answer or a quote if you asked for one."],
      ['We fill any gaps', "If I need more detail, I'll ask. A short call or chat is enough."],
      ['Next actions in writing', 'If we proceed, the scope and price are agreed in writing before any payment.'],
    ],
  },
  brief: {
    kicker: 'Thank you',
    title: 'Thanks. Your brief is in.',
    accent: ['brief'],
    intro: "Your brief is in. I'll read it properly and come back to you.",
    steps: [
      ['I review your brief', 'Every brief is read by me, not a bot or a sales team.'],
      ['You get a reply', "I'll write back in your inbox, and by email, with questions or a quote."],
      ['We fill any gaps', "If something in the brief is unclear, I'll ask before I price it."],
      ['Next actions in writing', 'If we go ahead, one price and a timeline, in writing, before any payment.'],
    ],
  },
  estimate: {
    kicker: 'Thank you',
    title: "Thanks. I've got your estimate.",
    accent: ['estimate.'],
    intro: "I've got what you sent. I'll review it and write back. This is not a fixed quote yet.",
    steps: [
      ['I look at what you sent', 'Your estimate is a starting point I will review, not a fixed quote.'],
      ['You get a reply', "I'll write back in your inbox, and by email, with a quote or with questions if I need them."],
      ['We fill any gaps', "If the scope needs tightening, I'll say so before anything is agreed."],
      ['Next actions in writing', 'A fixed quote, if we proceed, is in writing before any payment.'],
    ],
  },
  contact: {
    kicker: 'Thank you',
    title: 'Got it, thanks.',
    accent: ['thanks.'],
    intro: "Your message is in. I'll reply to the email you used.",
    steps: [
      ['I read your message', 'Every message is read by me, not a bot or a sales team.'],
      ['You get a reply', "I'll write back to the email you used. If you have an account, the same reply shows in your inbox."],
      ['We take it from there', "If you asked about a project, we can talk through the details once I've replied."],
      ['Next actions in writing', 'If we go ahead, the scope and price are agreed in writing before any payment.'],
    ],
  },
};

const DASHBOARD_HREF = '/account/brief';
const SIGN_IN_HREF = `/sign-in?next=${encodeURIComponent(DASHBOARD_HREF)}`;

const FAQS: { id: string; question: string; answer: string }[] = [
  {
    id: 'ty-when',
    question: 'When will I hear back?',
    answer: "I read every message myself, not a bot or a sales team. I'll write back when I've had a proper look. I don't quote a fixed reply time.",
  },
  {
    id: 'ty-pay',
    question: 'Do I pay anything now?',
    answer: 'No. Payments only happen after we agree the scope and price in writing. An estimate is not a quote, and it is not a request for payment.',
  },
  {
    id: 'ty-rev',
    question: 'What about revisions?',
    answer: 'Revision rounds are whatever the quote says. Work outside that scope is a new, agreed price.',
  },
  {
    id: 'ty-more',
    question: 'Can I add more details?',
    answer: "Yes. Reply to my email, or once you have an account, send a note from your inbox. I'll add it to what you already sent.",
  },
];

const Recap: React.FC<{ recap: ThankYouRecap }> = ({ recap }) => {
  const accent = recap.kind === 'brief' ? 'brief.' : recap.kind === 'estimate' ? 'estimate.' : 'message.';

  return (
    <div className="ty-recap" data-r>
      <Kicker n="02" light>What you sent</Kicker>
      <h2 className="r3-h2" data-r>What you sent, <em>{accent}</em></h2>
      <div className="r4-card r4-next-card">
        <span className="r4-sweep" aria-hidden="true" />
        {recap.kind === 'estimate' ? (
          <>
            {recap.total ? (
              <p className="r4-est-total"><small>Estimate total (not a quote)</small>{recap.total}</p>
            ) : (
              <p className="r4-est-total"><small>Estimate total (not a quote)</small>{recap.emptyCopy || 'The estimate range appears once pricing is set.'}</p>
            )}
            {recap.partial && recap.total ? (
              <p className="r4-est-note">Partial. Some selected lines were still TBD and are not in this total.</p>
            ) : (
              <p className="r4-est-note">This is the calculator estimate at the time you sent it. It is not a fixed quote and not a request for payment.</p>
            )}
            {recap.lines.length ? (
              <ul className="r4-est-lines">
                {recap.lines.map((l) => (
                  <li key={l.id} className={l.amount === 'TBD' ? 'is-tbd' : undefined}>
                    <span>{l.label}</span>
                    <b>{l.amount}</b>
                  </li>
                ))}
              </ul>
            ) : null}
          </>
        ) : recap.kind === 'brief' ? (
          <div className="r4-est-meta">
            {recap.package ? <p><span>Package</span>{recap.package}</p> : null}
            {recap.pages ? <p><span>Pages</span>{recap.pages}</p> : null}
            {recap.addOns ? <p><span>Add-ons</span>{recap.addOns}</p> : null}
            {recap.notes ? <p><span>Notes</span>{recap.notes}</p> : null}
          </div>
        ) : (
          <div className="r4-est-meta">
            {recap.subject ? <p><span>Subject</span>{recap.subject}</p> : null}
            {recap.firstLine ? <p><span>Your message</span>{recap.firstLine}</p> : null}
          </div>
        )}
      </div>
    </div>
  );
};

const FaqList: React.FC = () => {
  const [open, setOpen] = useState(0);
  return (
    <ol className="h5-faq-list r3-faq-list">
        {FAQS.map((f, i) => {
          const on = open === i;
          return (
            <li key={f.id} className="h5-faq-item" data-open={on ? '1' : undefined} data-r style={{ ['--i' as string]: i }}>
              <button type="button" className="h5-faq-q" aria-expanded={on} onClick={() => setOpen(on ? -1 : i)}>
                <span className="h5-faq-n">{String(i + 1).padStart(2, '0')}</span>
                <span className="h5-faq-t">{f.question}</span>
                <span className="h5-faq-x" aria-hidden="true"><i /><i /></span>
              </button>
              <div className="h5-faq-a" role="region"><div><p>{f.answer}</p></div></div>
            </li>
          );
        })}
    </ol>
  );
};

export const ThankYouPage: React.FC<{
  from?: ThankYouFrom;
  recap?: ThankYouRecap | null;
  signedIn?: boolean;
}> = ({ from = 'default', recap = null, signedIn = false }) => {
  const copy = COPY[from] ?? COPY.default;
  const hasRecap = Boolean(recap);
  const nextN = hasRecap ? '03' : '02';
  const faqN = hasRecap ? '04' : '03';

  return (
    <div className="ah-page v6-page r3-page">
      <section className="r3-phero r3-phero--short">
        <div className="ah-glow" aria-hidden="true" />
        <div className="r3-wrap">
          <p className="r3-kicker"><span>01</span><i />{copy.kicker}</p>
          <h1 className="r3-d1 r3-anim"><Split text={copy.title} accent={copy.accent} /></h1>
          <p className="r3-lead">{copy.intro}</p>
          <div className="r3-endcta-acts ty-actions" style={{ marginTop: 28 }}>
            <Btn href="/account/inbox" label="Open your inbox" variant="solid" arrow cursor="Inbox" />
            <Btn href="/account" label="Your dashboard" variant="ghost" cursor="Account" />
            <a className="r3-textlink" href="/book">Book a short call</a>
            <a className="r3-textlink" href="/">Back home</a>
          </div>
          <p className="r3-lead ty-dashline" style={{ marginTop: 22, opacity: 0.85 }}>
            {signedIn ? (
              <>You can see this anytime in your <a className="r3-textlink" href={DASHBOARD_HREF}>dashboard</a>.</>
            ) : (
              <>Sign in with the same email to see this in your <a className="r3-textlink" href={SIGN_IN_HREF}>dashboard</a>.</>
            )}
          </p>
        </div>
      </section>
      <PixelBand dir="in" />
      <section className="r3-sec r3-light r4-next">
        <div className="r3-wrap" style={{ display: 'grid', gap: 64 }}>
          {recap ? <Recap recap={recap} /> : null}
          <div>
            <Kicker n={nextN} light>What happens next</Kicker>
            <h2 className="r3-h2" data-r>What happens <em>next.</em></h2>
            <ol className="r4-next-list">
              {copy.steps.map(([t, d], i) => (
                <li key={t} className="r4-cell" data-r style={{ ['--i' as string]: i }}>
                  <div className="r4-card r4-next-card">
                    <span className="r4-sweep" aria-hidden="true" />
                    <span className="r4-next-n">{String(i + 1).padStart(2, '0')}</span>
                    <b>{t}</b>
                    <p>{d}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
          <div>
            <Kicker n={faqN} light>A few answers</Kicker>
            <h2 className="r3-h2" data-r>Quick <em>questions.</em></h2>
            <FaqList />
          </div>
        </div>
      </section>
      <PixelBand dir="out" />
    </div>
  );
};

export default ThankYouPage;

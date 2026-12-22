import React from 'react';
import type { QuoteRequest } from '@prisma/client';
import { formatCentsRange, type EstimateLine } from '@/lib/estimate-engine';
import { asSelections } from '@/lib/quote-requests';
import { intentLabel, quoteStatusLabel } from '@/lib/estimate-schema';
import { SITE_TYPES, STACKS, DESIGN, TIMELINE, EXTRAS, FEATURES, BUDGET, budgetComfortOptions, packageLabel } from '@/components/v6/r4/brief';
import type { Tier } from '@/lib/pricing';
import { formatAccountDateTime } from '@/lib/account-briefs';

function lab(list: { v: string; l: string }[], v: string) {
  return list.find((o) => o.v === v)?.l || v;
}

function lineText(l: EstimateLine): string {
  if (l.included) return 'Included';
  return formatCentsRange(l.minCents, l.maxCents) || 'TBD';
}

export const EstimateView: React.FC<{ row: QuoteRequest; tiers: Tier[] }> = ({ row, tiers }) => {
  const sel = asSelections(row.selections);
  const est = sel?.estimate;
  const rangeText = est ? formatCentsRange(est.minCents, est.maxCents) : null;
  const status = quoteStatusLabel(row.status);
  const intent = sel ? intentLabel(sel.intent) : 'Estimate request';
  const pkg = sel?.packageId ? packageLabel(sel.packageId, tiers) : '';
  const quote = sel?.quote;
  const quoteText = quote ? formatCentsRange(quote.amountCents, quote.amountCents) : null;

  return (
    <div className="ah-page v6-page r3-page">
      <section className="r3-phero r3-phero--short">
        <div className="ah-glow ah-glow-warm" aria-hidden="true" />
        <div className="r3-wrap">
          <p className="r3-kicker"><span>Estimate</span><i />Pinned link</p>
          <h1 className="r3-d1">Your estimate</h1>
        </div>
      </section>
      <section className="r3-sec r4-est">
        <div className="r3-wrap">
          <article className="r4-est-card ax-glass">
            <p className="r4-est-kicker">{intent} · {status}</p>
            <h2 className="r4-est-title">{row.name || 'Your brief'}</h2>
            <p className="r4-est-lead">
              Saved {formatAccountDateTime(row.createdAt)}. This page is a snapshot of the estimate at the time you sent the brief. It is not a fixed quote and not a checkout price.
            </p>
            {est?.ready && rangeText ? (
              <p className="r4-est-total"><small>Estimate range</small>{rangeText}</p>
            ) : (
              <p className="r4-est-total"><small>Estimate range</small>{est?.emptyCopy || 'Estimate range appears once pricing is set'}</p>
            )}
            {est?.partial && est.ready ? (
              <p className="r4-est-note">Partial — some selected lines were still TBD and are not in this range.</p>
            ) : (
              <p className="r4-est-note">Ahsan can later send a fixed quote on this same link — matching, raising, or discounting this estimate.</p>
            )}
            <div className="r4-est-meta">
              <p><span>Status</span>{status}</p>
              <p><span>Request</span>{intent}</p>
              {pkg ? <p><span>Package</span>{pkg}</p> : null}
              {sel?.type ? <p><span>Type</span>{lab(SITE_TYPES, sel.type)}</p> : null}
              {sel ? <p><span>Scope</span>{sel.pages} page{sel.pages === 1 ? '' : 's'}, {sel.sections} sections each</p> : null}
              {sel?.timeline ? <p><span>Timeline</span>{lab(TIMELINE, sel.timeline)}</p> : null}
              {sel?.stack ? <p><span>Stack</span>{lab(STACKS, sel.stack)}</p> : null}
              {sel?.design ? <p><span>Design</span>{lab(DESIGN, sel.design)}</p> : null}
              {sel?.budget ? <p><span>Budget comfort</span>{lab(budgetComfortOptions(tiers), sel.budget) || lab(BUDGET, sel.budget)}</p> : null}
              {sel?.offerAmount ? <p><span>Your offer</span>{sel.offerAmount}</p> : null}
            </div>
            {sel?.feats?.length ? (
              <p className="r4-est-note">Features: {FEATURES.filter((f) => sel.feats.includes(f.v)).map((f) => f.l).join(', ')}</p>
            ) : null}
            {sel?.extras?.length ? (
              <p className="r4-est-note">Add-ons: {EXTRAS.filter((e) => sel.extras.includes(e.v)).map((e) => e.l).join(', ')}</p>
            ) : null}
            {est?.lines?.length ? (
              <ul className="r4-est-lines">
                {est.lines.map((l) => {
                  const amount = lineText(l);
                  return (
                    <li key={l.id} className={amount === 'TBD' ? 'is-tbd' : undefined}>
                      <span>{l.label}</span>
                      <span>{amount}</span>
                    </li>
                  );
                })}
              </ul>
            ) : null}
            {quoteText ? (
              <div className="r4-est-quote">
                <p className="r4-est-total"><small>Final quote from the studio</small>{quoteText}</p>
                {quote?.note ? <p className="r4-est-note">{quote.note}</p> : null}
                {quote?.adjustedAt ? <p className="r4-est-note">Set {formatAccountDateTime(quote.adjustedAt)}</p> : null}
              </div>
            ) : null}
          </article>
        </div>
      </section>
    </div>
  );
};

export const EstimateMissing: React.FC = () => (
  <div className="ah-page v6-page r3-page">
    <div className="r4-est-missing">
      <h1 className="r3-h2">Estimate not found</h1>
      <p className="r3-lead">This link may be wrong or the estimate is no longer available. If you just sent a brief, check the email you used, or write to me and I will find it.</p>
    </div>
  </div>
);

import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import { getTiers } from '@/lib/cms';
import { currentCustomer } from '@/auth';
import { SectionHead } from '@/components/account/EmptyState';
import { BriefForm } from '@/components/account/BriefForm';
import { getCustomerBriefs } from '@/lib/account-briefs';
import { getCustomerQuoteViews } from '@/lib/quote-requests';
import { EstimateHistory } from '@/components/account/EstimateHistory';

export const metadata: Metadata = { title: 'Brief' };

export default async function BriefPage() {
  const me = await currentCustomer();
  const [tiers, briefs, quotes] = await Promise.all([
    getTiers(),
    me?.email ? getCustomerBriefs(me.email) : Promise.resolve([]),
    me?.email ? getCustomerQuoteViews(me.email) : Promise.resolve([]),
  ]);
  const hasBriefs = briefs.length > 0 || quotes.length > 0;
  return (
    <div className="cd-section">
      <SectionHead
        title={hasBriefs ? 'Your briefs' : 'Start a brief'}
        lede={hasBriefs
          ? 'The latest briefs and pinned estimates you have sent to the studio, with their status.'
          : 'Tell the studio what you need. A fixed quote comes back once this is in.'}
      />
      <EstimateHistory quotes={quotes} />
      <Suspense fallback={<div className="cd-card ax-glass cd-form" aria-hidden="true" />}>
        <BriefForm email={me?.email} name={me?.name} tiers={tiers} briefs={briefs} />
      </Suspense>
    </div>
  );
}

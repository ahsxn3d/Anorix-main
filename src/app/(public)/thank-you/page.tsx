import React from 'react';
import type { Metadata } from 'next';
import { currentCustomer } from '@/auth';
import { loadThankYouRecap } from '@/lib/thank-you-recap';
import { ThankYouPage, type ThankYouFrom } from '@/views/ThankYouPage';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export const metadata: Metadata = {
  title: 'Thanks | Anorix',
  robots: { index: false },
};

function fromParam(raw?: string): ThankYouFrom {
  if (raw === 'brief' || raw === 'estimate' || raw === 'contact') return raw;
  return 'default';
}

export default async function PublicThankYouRoute({
  searchParams,
}: {
  searchParams: Promise<{ from?: string; id?: string; t?: string }>;
}) {
  const sp = await searchParams;
  const from = fromParam(sp.from);
  const me = await currentCustomer();
  const recap = from === 'default'
    ? null
    : await loadThankYouRecap({ from, id: sp.id, token: sp.t, email: me?.email || null });
  return <ThankYouPage from={from} recap={recap} signedIn={Boolean(me)} />;
}

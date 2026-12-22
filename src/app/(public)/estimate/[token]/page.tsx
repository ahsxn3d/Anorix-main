import React from 'react';
import type { Metadata } from 'next';
import { findQuoteByToken } from '@/lib/quote-requests';
import { getTiers } from '@/lib/cms';
import { EstimateMissing, EstimateView } from '@/views/EstimatePage';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export const metadata: Metadata = { title: 'Your estimate' };

export default async function EstimateTokenPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const [row, tiers] = await Promise.all([findQuoteByToken(token), getTiers()]);
  if (!row) return <EstimateMissing />;
  return <EstimateView row={row} tiers={tiers} />;
}

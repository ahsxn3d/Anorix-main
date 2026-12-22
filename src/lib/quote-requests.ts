import { randomBytes } from 'crypto';
import type { Prisma } from '@prisma/client';
import authDb from '@/lib/auth-db';
import { formatCentsRange, type EstimateResult } from '@/lib/estimate-engine';
import { intentLabel, quoteStatusLabel, type QuoteStatus } from '@/lib/estimate-schema';
import { formatAccountDateTime } from '@/lib/account-briefs';

/** Refuse to read or write quotes unless we are on the anorix.dev Neon endpoint. */
export function assertAnorixDevDb() {
  const url = process.env.AUTH_DATABASE_URL || process.env.DATABASE_URL || '';
  if (!url.includes('ep-shy-sun-bdw0dx9w')) {
    throw new Error('Refusing to touch QuoteRequest: database host is not anorix.dev (ep-shy-sun-bdw0dx9w)');
  }
}

export function newPublicToken(): string {
  return randomBytes(24).toString('base64url');
}

export function isPublicToken(token: string): boolean {
  return /^[A-Za-z0-9_-]{20,64}$/.test(token || '');
}

export type StoredQuote = {
  amountCents: number;
  note: string;
  adjustedAt: string;
};

export type QuoteSelections = {
  publicToken: string;
  pricingConfigVersion: number;
  sourcePage: string | null;
  type: string;
  packageId: string;
  pages: number;
  sections: number;
  feats: string[];
  scenes: number;
  extras: string[];
  stack: string;
  design: string;
  timeline: string;
  budget: string;
  intent: 'estimate' | 'final_quote' | 'offer';
  offerAmount: string | null;
  offerAmountCents: number | null;
  estimate: EstimateResult;
  quote: StoredQuote | null;
};

export function asSelections(raw: unknown): QuoteSelections | null {
  if (!raw || typeof raw !== 'object') return null;
  const o = raw as Record<string, unknown>;
  if (typeof o.publicToken !== 'string') return null;
  return o as unknown as QuoteSelections;
}

export async function findQuoteByToken(token: string) {
  assertAnorixDevDb();
  if (!isPublicToken(token)) return null;
  const row = await authDb.quoteRequest.findFirst({
    where: { selections: { path: ['publicToken'], equals: token } },
  });
  return row;
}

export async function getQuotesByEmail(email: string) {
  assertAnorixDevDb();
  const address = (email || '').trim();
  if (!address) return [];
  return authDb.quoteRequest.findMany({
    where: { email: { equals: address, mode: 'insensitive' } },
    orderBy: { createdAt: 'desc' },
    take: 20,
  });
}

export async function listQuoteRequests(take = 80) {
  assertAnorixDevDb();
  return authDb.quoteRequest.findMany({
    orderBy: { createdAt: 'desc' },
    take,
  });
}

export async function getQuoteRequest(id: string) {
  assertAnorixDevDb();
  if (!id) return null;
  return authDb.quoteRequest.findUnique({ where: { id } });
}

export async function updateQuoteRequest(
  id: string,
  data: { status?: QuoteStatus; selections?: Prisma.InputJsonValue },
) {
  assertAnorixDevDb();
  return authDb.quoteRequest.update({
    where: { id },
    data,
  });
}

export { quoteStatusLabel };


export type QuoteView = {
  id: string;
  token: string;
  path: string;
  intentLabel: string;
  statusLabel: string;
  createdLabel: string;
  rangeLabel: string;
  packageId: string | null;
  offerLabel: string | null;
  quoteLabel: string | null;
};

export async function getCustomerQuoteViews(email: string): Promise<QuoteView[]> {
  const rows = await getQuotesByEmail(email);
  return rows.map((row) => {
    const sel = asSelections(row.selections);
    const range = sel?.estimate
      ? (formatCentsRange(sel.estimate.minCents, sel.estimate.maxCents) || sel.estimate.emptyCopy || 'Estimate range appears once pricing is set')
      : 'Estimate range appears once pricing is set';
    const quote = sel?.quote ? formatCentsRange(sel.quote.amountCents, sel.quote.amountCents) : null;
    return {
      id: row.id,
      token: sel?.publicToken || '',
      path: sel?.publicToken ? `/estimate/${sel.publicToken}` : '',
      intentLabel: intentLabel(sel?.intent || 'estimate'),
      statusLabel: quoteStatusLabel(row.status),
      createdLabel: formatAccountDateTime(row.createdAt),
      rangeLabel: range,
      packageId: sel?.packageId || null,
      offerLabel: sel?.offerAmount || null,
      quoteLabel: quote,
    };
  });
}

import { NextRequest, NextResponse } from 'next/server';
import { QUOTE_STATUSES, type QuoteStatus } from '@/lib/estimate-schema';
import {
  asSelections,
  getCustomerQuoteViews,
  getQuoteRequest,
  listQuoteRequests,
  updateQuoteRequest,
} from '@/lib/quote-requests';
import { parseOfferToCents } from '@/lib/estimate-engine';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

function authorized(req: NextRequest) {
  const secret = process.env.REVALIDATE_SECRET || '';
  if (!secret) return false;
  const header = req.headers.get('x-revalidate-secret') || req.headers.get('authorization')?.replace(/^Bearer\s+/i, '') || '';
  return header === secret;
}

export async function GET(req: NextRequest) {
  if (!authorized(req)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const email = req.nextUrl.searchParams.get('email');
  const id = req.nextUrl.searchParams.get('id');
  if (id) {
    const row = await getQuoteRequest(id);
    if (!row) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    const sel = asSelections(row.selections);
    return NextResponse.json({ ok: true, row, selections: sel });
  }
  if (email) {
    const quotes = await getCustomerQuoteViews(email);
    return NextResponse.json({ ok: true, quotes });
  }
  const rows = await listQuoteRequests(100);
  const quotes = rows.map((row) => {
    const sel = asSelections(row.selections);
    return {
      id: row.id,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
      name: row.name,
      email: row.email,
      phone: row.phone,
      company: row.company,
      status: row.status,
      ideaText: row.ideaText,
      selections: sel,
    };
  });
  return NextResponse.json({ ok: true, quotes });
}

export async function POST(req: NextRequest) {
  if (!authorized(req)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }
  const o = (body || {}) as Record<string, unknown>;
  const id = typeof o.id === 'string' ? o.id : '';
  if (!id) return NextResponse.json({ error: 'Missing id' }, { status: 400 });
  const row = await getQuoteRequest(id);
  if (!row) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  const sel = asSelections(row.selections) || (row.selections as never);
  if (!sel || typeof sel !== 'object') return NextResponse.json({ error: 'Selections missing' }, { status: 400 });

  let status = row.status as QuoteStatus;
  if (typeof o.status === 'string' && (QUOTE_STATUSES as readonly string[]).includes(o.status)) {
    status = o.status as QuoteStatus;
  }

  let quote = sel.quote;
  const amountRaw = typeof o.amount === 'string' ? o.amount : typeof o.amountCents === 'number' ? String(o.amountCents / 100) : '';
  const note = typeof o.note === 'string' ? o.note.trim().slice(0, 2000) : quote?.note || '';
  if (amountRaw) {
    const amountCents = typeof o.amountCents === 'number' && Number.isFinite(o.amountCents)
      ? Math.round(o.amountCents)
      : parseOfferToCents(amountRaw);
    if (amountCents == null || amountCents <= 0) {
      return NextResponse.json({ error: 'Enter a valid quote amount in USD.' }, { status: 400 });
    }
    quote = { amountCents, note, adjustedAt: new Date().toISOString() };
    if (status === 'NEW' || status === 'REVIEWING') status = 'QUOTED';
  } else if (typeof o.note === 'string' && quote) {
    quote = { ...quote, note, adjustedAt: new Date().toISOString() };
  }

  const nextSel = { ...sel, quote };
  const updated = await updateQuoteRequest(id, { status, selections: nextSel });
  return NextResponse.json({ ok: true, row: updated, selections: asSelections(updated.selections) });
}

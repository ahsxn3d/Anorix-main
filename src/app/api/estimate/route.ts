import { NextRequest, NextResponse } from 'next/server';
import { currentCustomer } from '@/auth';
import authDb from '@/lib/auth-db';
import { rateLimit, clientIp } from '@/lib/rate-limit';
import { computeEstimate, defaultPackageName, parseOfferToCents } from '@/lib/estimate-engine';
import { EstimateSubmitSchema, storedIntent } from '@/lib/estimate-schema';
import { assertAnorixDevDb, newPublicToken } from '@/lib/quote-requests';
import { signThankYouAccess } from '@/lib/thank-you-access';
import { getTiers } from '@/lib/cms';
import { packageLabel, summary, type BriefState } from '@/components/v6/r4/brief';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET() {
  return NextResponse.json({ error: 'Method not allowed' }, { status: 405 });
}

export async function POST(req: NextRequest) {
  const rl = rateLimit(`estimate:${clientIp(req)}`, 5, 60_000);
  if (!rl.ok) {
    return NextResponse.json(
      { success: false, error: 'Too many requests. Try again shortly.' },
      { status: 429, headers: { 'Retry-After': String(rl.retryAfterSec) } },
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ success: false, error: 'Invalid request' }, { status: 400 });
  }

  const parsed = EstimateSubmitSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { success: false, error: parsed.error.issues[0]?.message || 'Invalid estimate form' },
      { status: 400 },
    );
  }
  const d = parsed.data;
  if (d.website && d.website.trim()) {
    // Honeypot: pretend success so bots move on, but do not store.
    return NextResponse.json({ success: true, skipped: true });
  }

  const intent = storedIntent(d.intent);
  const offerAmountCents = intent === 'offer' ? parseOfferToCents(d.offerAmount || '') : null;
  if (intent === 'offer' && offerAmountCents == null) {
    return NextResponse.json({ success: false, error: 'Add a valid offer amount in USD.' }, { status: 400 });
  }

  const me = await currentCustomer();
  const email = me?.email || d.email;
  const name = d.name || me?.name || 'Anonymous';

  const sel = {
    packageId: d.packageId || '',
    pages: d.pages,
    feats: d.feats,
    scenes: d.scenes,
    extras: d.extras,
    stack: d.stack || '',
    design: d.design || '',
    timeline: d.timeline || '',
  };

  const tiers = await getTiers();
  const estimate = computeEstimate(sel, (id) => packageLabel(id, tiers) || defaultPackageName(id));
  const publicToken = newPublicToken();

  const brief: BriefState = {
    type: d.type || '',
    packageId: d.packageId || '',
    pages: d.pages,
    sections: d.sections,
    feats: d.feats,
    scenes: d.scenes,
    stack: d.stack || '',
    design: d.design || '',
    timeline: d.timeline || '',
    budget: d.budget || '',
    extras: d.extras,
    intent: intent === 'final_quote' ? 'quote' : intent,
    offerAmount: d.offerAmount || '',
    name,
    email,
    phone: d.phone || '',
    company: d.company || '',
  };

  const selections = {
    publicToken,
    pricingConfigVersion: estimate.pricingConfigVersion,
    sourcePage: d.sourcePage || null,
    type: d.type || '',
    packageId: d.packageId || '',
    pages: d.pages,
    sections: d.sections,
    feats: d.feats,
    scenes: d.scenes,
    extras: d.extras,
    stack: d.stack || '',
    design: d.design || '',
    timeline: d.timeline || '',
    budget: d.budget || '',
    intent,
    offerAmount: d.offerAmount || null,
    offerAmountCents,
    estimate,
    quote: null,
  };

  try {
    assertAnorixDevDb();
    const row = await authDb.quoteRequest.create({
      data: {
        selections,
        ideaMode: 'merge',
        ideaText: summary(brief, tiers),
        name,
        email,
        phone: d.phone || null,
        company: d.company || null,
        budgetRange: d.budget || null,
        timeline: d.timeline || null,
        status: 'NEW',
      },
    });
    return NextResponse.json({
      success: true,
      id: row.id,
      token: publicToken,
      access: signThankYouAccess({ from: 'estimate', id: row.id }),
      path: `/estimate/${publicToken}`,
      estimate: {
        ready: estimate.ready,
        partial: estimate.partial,
        minCents: estimate.minCents,
        maxCents: estimate.maxCents,
        emptyCopy: estimate.emptyCopy,
      },
    });
  } catch (error) {
    console.error('[estimate POST]', (error as Error).message);
    return NextResponse.json({ success: false, error: 'Could not save the estimate. Try again, or email me directly.' }, { status: 500 });
  }
}

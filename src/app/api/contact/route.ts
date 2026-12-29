import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import authDb from '@/lib/auth-db';
import { rateLimit, clientIp } from '@/lib/rate-limit';
import { saveLocalInquiry } from '@/lib/local-inquiry';
import { currentCustomer } from '@/auth';
import { assertAnorixDevDb } from '@/lib/quote-requests';
import { signThankYouAccess } from '@/lib/thank-you-access';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

const ContactSchema = z.object({
  name: z.string().trim().max(120).optional().nullable(),
  email: z.string().trim().email().max(200),
  company: z.string().trim().max(160).optional().nullable(),
  projectType: z.string().trim().max(80).optional().nullable(),
  budget: z.string().trim().max(80).optional().nullable(),
  timeline: z.string().trim().max(80).optional().nullable(),
  message: z.string().trim().min(1).max(2000),
  sourcePage: z.string().trim().max(300).optional().nullable(),
  thanksFrom: z.enum(['brief', 'contact']).optional(),
  website: z.string().max(200).optional().nullable(),
});

function realDatabaseUrl() {
  const url = process.env.DATABASE_URL || '';
  return Boolean(url) && !url.includes('username:password');
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/** Optional Resend send. No SDK and no key required to run the site. */
async function sendResend(input: {
  name: string;
  email: string;
  projectType: string;
  budget: string;
  timeline: string;
  message: string;
  sourcePage: string | null;
}) {
  const key = process.env.RESEND_API_KEY;
  if (!key) return false;
  const to = process.env.CONTACT_INBOX || 'ahsxn3d@gmail.com';
  const from = process.env.RESEND_FROM || 'Anorix <onboarding@resend.dev>';
  const text = [
    `Name: ${input.name}`,
    `Email: ${input.email}`,
    `Type: ${input.projectType}`,
    `Budget: ${input.budget}`,
    `Timeline: ${input.timeline}`,
    `Source: ${input.sourcePage || '—'}`,
    '',
    input.message,
  ].join('\n');
  const html = `<pre style="font:14px/1.5 sans-serif;white-space:pre-wrap">${escapeHtml(text)}</pre>`;
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from,
      to: [to],
      reply_to: input.email,
      subject: `Anorix brief${input.name && input.name !== 'Anonymous' ? ` from ${input.name}` : ''}`,
      text,
      html,
    }),
  });
  if (!res.ok) throw new Error(`Resend ${res.status}`);
  return true;
}

/** Public list of contact submissions is closed. Dashboard reads via its own Prisma. */
export async function GET() {
  return NextResponse.json({ error: 'Method not allowed' }, { status: 405 });
}

export async function POST(req: NextRequest) {
  const rl = rateLimit(`contact:${clientIp(req)}`, 3, 10 * 60_000);
  if (!rl.ok) {
    return NextResponse.json(
      { success: false, error: 'Too many requests. Try again shortly.' },
      { status: 429, headers: { 'Retry-After': String(rl.retryAfterSec) } }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ success: false, error: 'Invalid request' }, { status: 400 });
  }

  const parsed = ContactSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { success: false, error: parsed.error.issues[0]?.message || 'Invalid contact form' },
      { status: 400 }
    );
  }
  const d = parsed.data;
  if ((d.website || '').trim()) {
    return NextResponse.json({ success: true });
  }
  // When signed in, store the session email so the brief can be listed
  // on /account without a customerId column (none exists; no migration).
  const me = await currentCustomer();

  const payload = {
    name: (d.name || '').trim() || me?.name || 'Anonymous',
    email: me?.email || d.email,
    company: d.company || '',
    projectType: d.projectType || 'General Inquiry',
    budget: d.budget || 'Undisclosed',
    timeline: d.timeline || 'Standard',
    message: d.message,
    sourcePage: d.sourcePage || null,
  };

  const errors: string[] = [];
  let saved = false;
  let createdId = '';
  const hasDb = realDatabaseUrl();
  // Vercel / next start: a local file write is ephemeral and must not count as delivery.
  const ephemeralFs = process.env.VERCEL === '1' || process.env.NODE_ENV === 'production';

  try {
    saveLocalInquiry(payload);
    if (!ephemeralFs) saved = true;
  } catch (error) {
    errors.push(`file:${(error as Error).message}`);
  }

  if (hasDb) {
    try {
      assertAnorixDevDb();
      const row = await authDb.contactSubmission.create({
        data: {
          name: payload.name,
          email: payload.email,
          company: payload.company,
          projectType: payload.projectType,
          budget: payload.budget,
          timeline: payload.timeline,
          message: payload.message,
          sourcePage: payload.sourcePage,
          status: 'UNREAD',
        },
      });
      createdId = row.id;
      saved = true;
    } catch (error) {
      errors.push(`db:${(error as Error).message}`);
    }
  } else if (!process.env.RESEND_API_KEY) {
    console.error('[contact POST] DATABASE_URL is missing or a placeholder and RESEND_API_KEY is not set. Briefs will be dropped unless a local file write succeeded.');
  }

  try {
    if (await sendResend(payload)) saved = true;
  } catch (error) {
    errors.push(`resend:${(error as Error).message}`);
  }

  if (!saved) {
    console.error('[contact POST] brief was not stored or emailed; refusing to drop it silently', {
      hasDb,
      hasResendKey: Boolean(process.env.RESEND_API_KEY),
      ephemeralFs,
      errors,
    });
    return NextResponse.json({ success: false, error: 'Could not send message' }, { status: 500 });
  }
  if (errors.length) console.warn('[contact POST] partial persist', errors);
  const thanksFrom = d.thanksFrom === 'brief' ? 'brief' : 'contact';
  const token = createdId ? signThankYouAccess({ from: thanksFrom, id: createdId }) : null;
  return NextResponse.json({ success: true, id: createdId || undefined, token: token || undefined });
}

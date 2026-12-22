import { NextRequest, NextResponse } from 'next/server';
import authDb from '@/lib/auth-db';
import { assertAnorixDevDb } from '@/lib/quote-requests';
import { addMessage, ownsThread, parseThreadKey } from '@/lib/inbox-messages';
import { clearPresence, getPresence, isPresenceKind, setPresence } from '@/lib/inbox-presence';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

/** Same shared secret as /api/internal/quotes. Cortex is the only caller. */
function authorized(req: NextRequest) {
  const secret = process.env.REVALIDATE_SECRET || '';
  if (!secret) return false;
  const header = req.headers.get('x-revalidate-secret') || req.headers.get('authorization')?.replace(/^Bearer\s+/i, '') || '';
  return header === secret;
}

/**
 * GET  ?unread=1            client messages the studio has not read yet
 * GET  ?email=a@b.c         every message for that client
 * POST { email, threadKey, body }   studio reply into a client's thread
 * POST { readIds: string[] }        mark client messages as read by the studio
 */
export async function GET(req: NextRequest) {
  if (!authorized(req)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  try {
    assertAnorixDevDb();
    const email = (req.nextUrl.searchParams.get('email') || '').trim();
    const threadKey = (req.nextUrl.searchParams.get('threadKey') || '').trim();
    if (req.nextUrl.searchParams.get('presence') === '1') {
      if (!email || !parseThreadKey(threadKey)) return NextResponse.json({ error: 'email and a valid threadKey are required' }, { status: 400 });
      const customer = await authDb.customer.findFirst({ where: { email: { equals: email, mode: 'insensitive' } }, select: { id: true } });
      if (!customer || !(await ownsThread(email, threadKey))) return NextResponse.json({ ok: true, presence: null });
      const kind = getPresence(customer.id, threadKey, 'client');
      return NextResponse.json({ ok: true, presence: kind ? { actor: 'client', kind } : null });
    }
    const unread = req.nextUrl.searchParams.get('unread') === '1';
    const where = {
      ...(unread ? { author: 'client', readByStudioAt: null } : {}),
      ...(email ? { customer: { email: { equals: email, mode: 'insensitive' as const } } } : {}),
    };
    const rows = await authDb.inboxMessage.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take: 200,
      include: { customer: { select: { email: true, name: true } } },
    });
    return NextResponse.json({
      ok: true,
      messages: rows.map((r) => ({
        id: r.id,
        threadKey: r.threadKey,
        author: r.author,
        kind: r.kind,
        body: r.body,
        createdAt: r.createdAt,
        readByStudioAt: r.readByStudioAt,
        email: r.customer.email,
        name: r.customer.name,
      })),
    });
  } catch (e) {
    console.error('[inbox api] read failed', (e as Error).message);
    return NextResponse.json({ error: 'Inbox is not available' }, { status: 503 });
  }
}

export async function POST(req: NextRequest) {
  if (!authorized(req)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  let body: unknown;
  try { body = await req.json(); } catch { return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 }); }
  const o = (body || {}) as Record<string, unknown>;
  try {
    assertAnorixDevDb();
    if ('presence' in o) {
      const email = typeof o.email === 'string' ? o.email.trim() : '';
      const threadKey = typeof o.threadKey === 'string' ? o.threadKey.trim() : '';
      if (!email || !parseThreadKey(threadKey)) return NextResponse.json({ error: 'email and a valid threadKey are required' }, { status: 400 });
      const customer = await authDb.customer.findFirst({ where: { email: { equals: email, mode: 'insensitive' } }, select: { id: true } });
      if (!customer) return NextResponse.json({ error: 'No client account for that email' }, { status: 404 });
      if (!(await ownsThread(email, threadKey))) return NextResponse.json({ error: 'That thread does not belong to this client' }, { status: 404 });
      if (o.presence === null || o.presence === '') {
        clearPresence(customer.id, threadKey, 'studio');
        return NextResponse.json({ ok: true, presence: null });
      }
      if (!isPresenceKind(o.presence)) return NextResponse.json({ error: 'presence must be typing, recording, attaching, or null' }, { status: 400 });
      setPresence(customer.id, threadKey, 'studio', o.presence);
      return NextResponse.json({ ok: true, presence: { actor: 'studio', kind: o.presence } });
    }
    if (Array.isArray(o.readIds)) {
      const ids = o.readIds.filter((x): x is string => typeof x === 'string').slice(0, 200);
      const res = await authDb.inboxMessage.updateMany({
        where: { id: { in: ids }, author: 'client', readByStudioAt: null },
        data: { readByStudioAt: new Date() },
      });
      return NextResponse.json({ ok: true, updated: res.count });
    }
    const email = typeof o.email === 'string' ? o.email.trim() : '';
    const threadKey = typeof o.threadKey === 'string' ? o.threadKey.trim() : '';
    const text = typeof o.body === 'string' ? o.body.trim() : '';
    if (!email || !parseThreadKey(threadKey)) return NextResponse.json({ error: 'email and a valid threadKey are required' }, { status: 400 });
    if (!text || text.length > 4000) return NextResponse.json({ error: 'body must be 1 to 4000 characters' }, { status: 400 });
    const customer = await authDb.customer.findFirst({ where: { email: { equals: email, mode: 'insensitive' } }, select: { id: true } });
    if (!customer) return NextResponse.json({ error: 'No client account for that email' }, { status: 404 });
    if (!(await ownsThread(email, threadKey))) return NextResponse.json({ error: 'That thread does not belong to this client' }, { status: 404 });
    const saved = await addMessage({ customerId: customer.id, threadKey, author: 'studio', body: text });
    return NextResponse.json({ ok: true, message: { id: saved.id, createdAt: saved.at } });
  } catch (e) {
    console.error('[inbox api] write failed', (e as Error).message);
    return NextResponse.json({ error: 'Inbox is not available' }, { status: 503 });
  }
}

import { createHmac, timingSafeEqual } from 'crypto';

/** Short-lived capability for a guest to reread their own thank-you recap. */
const TTL_MS = 2 * 60 * 60 * 1000;
const KIND = 'ty1';

export type ThankYouFromKind = 'brief' | 'estimate' | 'contact';

export type ThankYouAccess = {
  from: ThankYouFromKind;
  id: string;
};

function secret(): string {
  return process.env.AUTH_SECRET || '';
}

function isKind(v: unknown): v is ThankYouFromKind {
  return v === 'brief' || v === 'estimate' || v === 'contact';
}

export function signThankYouAccess(access: ThankYouAccess, now = Date.now()): string | null {
  const s = secret();
  if (!s || !access.id || !isKind(access.from)) return null;
  const payload = Buffer.from(JSON.stringify({ k: KIND, from: access.from, id: access.id, exp: now + TTL_MS }), 'utf8').toString('base64url');
  const sig = createHmac('sha256', s).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

export function verifyThankYouAccess(raw?: string | null, now = Date.now()): ThankYouAccess | null {
  if (!raw || typeof raw !== 'string' || !secret()) return null;
  const i = raw.lastIndexOf('.');
  if (i <= 0) return null;
  const payload = raw.slice(0, i);
  const sig = raw.slice(i + 1);
  const expected = createHmac('sha256', secret()).update(payload).digest('base64url');
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return null;
  try {
    if (!timingSafeEqual(a, b)) return null;
  } catch {
    return null;
  }
  try {
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as Record<string, unknown>;
    if (data.k !== KIND || typeof data.exp !== 'number' || data.exp < now) return null;
    if (!isKind(data.from) || typeof data.id !== 'string' || !data.id || data.id.length > 80) return null;
    return { from: data.from, id: data.id };
  } catch {
    return null;
  }
}

export function isRecordId(id?: string | null): id is string {
  return typeof id === 'string' && /^[a-z0-9_-]{8,80}$/i.test(id);
}

export function emailsMatch(a?: string | null, b?: string | null): boolean {
  const x = (a || '').trim().toLowerCase();
  const y = (b || '').trim().toLowerCase();
  return Boolean(x && y && x === y);
}

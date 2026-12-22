'use server';

import { createHash, randomBytes } from 'node:crypto';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { AuthError } from 'next-auth';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { signIn, signOut, normEmail, oauthAvailability } from '@/auth';
import authDb from '@/lib/auth-db';
import { rateLimit } from '@/lib/rate-limit';
import { sendPasswordResetEmail } from '@/lib/auth-email';

export type AuthFormState = { error?: string; ok?: string; email?: string; name?: string; field?: 'email' | 'password' | 'confirm' | 'terms' };

const RESET_TTL_MS = 60 * 60 * 1000;
const BCRYPT_COST = 12;

/** Only same-site relative paths, so ?next= can't bounce people to another site. */
function safeNext(v: unknown): string {
  const s = String(v ?? '');
  return s.startsWith('/') && !s.startsWith('//') && !s.startsWith('/\\') ? s : '/account';
}

async function ipKey() {
  const h = await headers();
  return (h.get('x-forwarded-for') || '').split(',')[0]?.trim() || h.get('x-real-ip') || 'local';
}

/** Base URL for links in emails. Production uses the configured site URL, never the request Host header. */
async function siteOrigin() {
  const env = (process.env.AUTH_URL || process.env.NEXT_PUBLIC_APP_URL || '').replace(/\/+$/, '');
  if (process.env.NODE_ENV === 'production') return env || 'https://anorix.dev';
  const h = await headers();
  const host = h.get('host');
  return host ? `${h.get('x-forwarded-proto') || 'http'}://${host}` : env || 'http://localhost:3061';
}

const tokenHash = (raw: string) => createHash('sha256').update(raw).digest('hex');

const password = z.string().min(8, 'Use at least 8 characters.').max(128, 'Use 128 characters or fewer.');
const signUpSchema = z.object({
  name: z.string().trim().max(80, 'Keep the name under 80 characters.'),
  email: z.string().trim().toLowerCase().email('Enter a valid email.').max(200),
  password,
  terms: z.literal('yes', { errorMap: () => ({ message: 'Agree to the Terms and Privacy policy to continue.' }) }),
});

async function passwordSignIn(email: string, pw: string, next: string): Promise<AuthFormState> {
  try {
    await signIn('credentials', { email, password: pw, redirectTo: next });
  } catch (e) {
    if (e instanceof AuthError) {
      const code = (e as { code?: string }).code;
      if (code === 'rate_limited') return { error: 'Too many attempts. Wait a few minutes and try again.', email };
      if (e.type === 'CredentialsSignin') return { error: 'Email or password is wrong.', email };
      return { error: 'Sign-in failed. Try again in a moment.', email };
    }
    throw e; // includes the success redirect
  }
  return {};
}

export async function signInAction(_prev: AuthFormState, fd: FormData): Promise<AuthFormState> {
  const email = normEmail(fd.get('email'));
  const pw = String(fd.get('password') ?? '');
  if (!email || !pw) return { error: 'Enter your email and password.', email };
  if (!rateLimit('signin-ip:' + (await ipKey()), 20, 10 * 60_000).ok) return { error: 'Too many attempts. Wait a few minutes and try again.', email };
  return passwordSignIn(email, pw, safeNext(fd.get('next')));
}

export async function signUpAction(_prev: AuthFormState, fd: FormData): Promise<AuthFormState> {
  const raw = {
    name: String(fd.get('name') ?? ''),
    email: String(fd.get('email') ?? ''),
    password: String(fd.get('password') ?? ''),
    terms: String(fd.get('terms') ?? ''),
  };
  const keep = { email: raw.email, name: raw.name };
  const parsed = signUpSchema.safeParse(raw);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    const f = issue?.path[0];
    return { error: issue?.message || 'Check the form and try again.', field: f === 'email' || f === 'password' || f === 'terms' ? f : undefined, ...keep };
  }
  const { email } = parsed.data;
  const name = parsed.data.name || null;
  if (!rateLimit('signup-ip:' + (await ipKey()), 6, 60 * 60_000).ok) return { error: 'Too many sign-ups from this connection. Try again later.', ...keep };
  try {
    const exists = await authDb.customer.findUnique({ where: { email }, select: { id: true } });
    if (exists) return { error: 'An account with this email already exists. Sign in, or reset the password.', field: 'email', ...keep };
    await authDb.customer.create({ data: { email, name, provider: 'email', passwordHash: await bcrypt.hash(parsed.data.password, BCRYPT_COST) } });
  } catch (e) {
    console.error('[auth] sign-up failed', (e as Error).message);
    return { error: 'Could not create the account right now. Try again in a moment.', ...keep };
  }
  return passwordSignIn(email, parsed.data.password, safeNext(fd.get('next')));
}

export async function oauthSignInAction(fd: FormData) {
  const provider = String(fd.get('provider') ?? '');
  const on = oauthAvailability() as Record<string, boolean>;
  if (provider !== 'google' && provider !== 'github') redirect('/sign-in');
  if (!on[provider]) redirect('/sign-in');
  await signIn(provider, { redirectTo: safeNext(fd.get('next')) });
}

export async function signOutAction() {
  await signOut({ redirectTo: '/' });
}

const SENT = 'If an account exists for that email, a reset link is on its way. It expires in 1 hour.';

export async function requestPasswordResetAction(_prev: AuthFormState, fd: FormData): Promise<AuthFormState> {
  const email = normEmail(fd.get('email'));
  if (!z.string().email().safeParse(email).success) return { error: 'Enter a valid email.', email };
  if (!rateLimit('reset-ip:' + (await ipKey()), 6, 60 * 60_000).ok || !rateLimit('reset:' + email, 3, 60 * 60_000).ok) {
    return { error: 'Too many reset requests. Try again later.', email };
  }
  try {
    const c = await authDb.customer.findUnique({ where: { email }, select: { id: true, disabled: true } });
    if (c && !c.disabled) {
      const raw = randomBytes(32).toString('base64url');
      await authDb.passwordResetToken.deleteMany({ where: { customerId: c.id, usedAt: null } });
      await authDb.passwordResetToken.create({ data: { customerId: c.id, tokenHash: tokenHash(raw), expiresAt: new Date(Date.now() + RESET_TTL_MS) } });
      const sent = await sendPasswordResetEmail(email, `${await siteOrigin()}/reset-password?token=${raw}`);
      if (!sent) return { error: 'The reset email could not be sent right now. Try again in a few minutes.', email };
    }
  } catch (e) {
    console.error('[auth] reset request failed', (e as Error).message);
    return { error: 'Something went wrong. Try again in a moment.', email };
  }
  return { ok: SENT, email };
}

export async function resetPasswordAction(_prev: AuthFormState, fd: FormData): Promise<AuthFormState> {
  const raw = String(fd.get('token') ?? '');
  const pw = String(fd.get('password') ?? '');
  const confirm = String(fd.get('confirm') ?? '');
  const p = password.safeParse(pw);
  if (!p.success) return { error: p.error.issues[0]?.message, field: 'password' };
  if (pw !== confirm) return { error: 'The two passwords do not match.', field: 'confirm' };
  if (!raw) return { error: 'This reset link is missing its token. Request a new one.' };
  if (!rateLimit('reset-set-ip:' + (await ipKey()), 10, 60 * 60_000).ok) return { error: 'Too many attempts. Try again later.' };
  try {
    const t = await authDb.passwordResetToken.findUnique({ where: { tokenHash: tokenHash(raw) }, include: { customer: true } });
    if (!t || t.usedAt || t.expiresAt < new Date() || t.customer.disabled) return { error: 'This reset link has expired or was already used. Request a new one.' };
    const hash = await bcrypt.hash(pw, BCRYPT_COST);
    await authDb.$transaction([
      authDb.customer.update({ where: { id: t.customerId }, data: { passwordHash: hash, emailVerified: t.customer.emailVerified ?? new Date() } }),
      authDb.passwordResetToken.update({ where: { id: t.id }, data: { usedAt: new Date() } }),
      authDb.passwordResetToken.deleteMany({ where: { customerId: t.customerId, id: { not: t.id } } }),
    ]);
  } catch (e) {
    console.error('[auth] reset failed', (e as Error).message);
    return { error: 'Something went wrong. Try again in a moment.' };
  }
  redirect('/sign-in?reset=1');
}

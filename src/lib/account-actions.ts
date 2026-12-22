'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { currentCustomer, signOut, unstable_update } from '@/auth';
import authDb from '@/lib/auth-db';
import { rateLimit } from '@/lib/rate-limit';
import { COUNTRIES } from '@/lib/payments/countries';
import { displayAvatarSrc, parseAvatarDataUrl, providerAvatarUrl } from '@/lib/avatar';

export type AccountFormState = { error?: string; ok?: string; image?: string | null };

const COUNTRY_CODES = new Set(COUNTRIES.map((c) => c.code));
const CURRENCIES = new Set(['USD', 'EUR', 'GBP', 'AED', 'PKR', 'CAD', 'AUD']);
const THEMES = new Set(['glass', 'frosted', 'solid', 'cream']);
const NOTE_KEYS = ['orders', 'invoices', 'meetings', 'inbox'] as const;

function touchAccount() {
  revalidatePath('/account', 'layout');
  revalidatePath('/account');
  revalidatePath('/account/profile');
  revalidatePath('/');
}

export async function saveProfileAction(_prev: AccountFormState, fd: FormData): Promise<AccountFormState> {
  const me = await currentCustomer();
  if (!me) return { error: 'Please sign in again.' };

  const name = String(fd.get('name') ?? '').trim();
  const phone = String(fd.get('phone') ?? '').trim();
  const company = String(fd.get('company') ?? '').trim();
  const country = String(fd.get('country') ?? '').trim();
  const preferredCurrency = String(fd.get('currency') ?? fd.get('preferredCurrency') ?? '').trim();

  if (name.length > 80) return { error: 'Keep the name under 80 characters.' };
  if (phone.length > 40) return { error: 'Keep the phone number shorter.' };
  if (company.length > 120) return { error: 'Keep the company name under 120 characters.' };
  if (country && !COUNTRY_CODES.has(country)) return { error: 'Pick a country from the list.' };
  if (preferredCurrency && !CURRENCIES.has(preferredCurrency)) return { error: 'Pick a currency from the list.' };

  await authDb.customer.update({
    where: { id: me.id },
    data: {
      name: name || null,
      phone: phone || null,
      company: company || null,
      country: country || null,
      preferredCurrency: preferredCurrency || null,
    },
  });
  touchAccount();
  return { ok: 'Profile saved.' };
}


export async function saveAvatarAction(_prev: AccountFormState, fd: FormData): Promise<AccountFormState> {
  const me = await currentCustomer();
  if (!me) return { error: 'Please sign in again.' };
  if (!rateLimit('avatar:' + me.id, 12, 10 * 60_000).ok) return { error: 'Too many attempts. Wait a few minutes and try again.' };

  const intent = String(fd.get('intent') ?? 'upload').toLowerCase();
  let image: string | null;
  let ok: string;

  if (intent === 'remove') {
    image = null;
    ok = 'Photo removed.';
  } else if (intent === 'google' || intent === 'github') {
    const url = await providerAvatarUrl(me.id, intent);
    if (!url) {
      const label = intent === 'google' ? 'Google' : 'GitHub';
      return { error: `Couldn't load your ${label} photo. Try connecting ${label} again, then retry.` };
    }
    image = url;
    ok = intent === 'google' ? 'Using your Google photo.' : 'Using your GitHub photo.';
  } else {
    const parsed = parseAvatarDataUrl(String(fd.get('image') ?? ''));
    if (!parsed) return { error: 'Please choose a PNG, JPG or WebP photo under 60 KB.' };
    image = parsed;
    ok = 'Photo saved.';
  }

  const updated = await authDb.customer.update({
    where: { id: me.id },
    data: { image },
    select: { image: true, name: true, updatedAt: true },
  });
  const shown = displayAvatarSrc(updated.image, updated.updatedAt);
  try {
    await unstable_update({ user: { image: shown, name: updated.name } });
  } catch {
    // The row is saved; the header will catch up on the next session read if the cookie update fails.
  }
  touchAccount();
  return { ok, image: shown };
}


export async function saveNotificationsAction(_prev: AccountFormState, fd: FormData): Promise<AccountFormState> {
  const me = await currentCustomer();
  if (!me) return { error: 'Please sign in again.' };

  let raw: unknown = null;
  const packed = String(fd.get('prefs') ?? '').trim();
  if (packed) {
    try { raw = JSON.parse(packed); } catch { return { error: 'Could not read notification choices. Try again.' }; }
  }

  const prefs: Record<string, boolean> = {};
  const src = raw && typeof raw === 'object' && !Array.isArray(raw) ? (raw as Record<string, unknown>) : {};
  for (const key of NOTE_KEYS) prefs[key] = src[key] === true;

  await authDb.customer.update({
    where: { id: me.id },
    data: { notificationPrefs: prefs },
  });
  touchAccount();
  return { ok: 'Notification choices saved.' };
}

export async function saveThemeAction(theme: string): Promise<AccountFormState> {
  const me = await currentCustomer();
  if (!me) return { error: 'Please sign in again.' };
  if (!THEMES.has(theme)) return { error: 'Pick Glass, Frosted Glass, Solid or Cream.' };

  await authDb.customer.update({
    where: { id: me.id },
    data: { theme },
  });
  revalidatePath('/account', 'layout');
  revalidatePath('/account/profile');
  return { ok: 'Appearance saved.' };
}

export async function requestAccountDeletionAction(_prev: AccountFormState, _fd: FormData): Promise<AccountFormState> {
  const me = await currentCustomer();
  if (!me) return { error: 'Please sign in again.' };
  if (me.deleteRequestedAt) return { ok: 'A close request is already on file.' };

  await authDb.customer.update({
    where: { id: me.id },
    data: { deleteRequestedAt: new Date() },
  });
  touchAccount();
  return { ok: 'A request to close this account has been sent. Anorix will take it from here.' };
}

const BCRYPT_COST = 12;
const passwordSchema = z.string().min(8, 'Use at least 8 characters.').max(128, 'Use 128 characters or fewer.');

export async function changePasswordAction(_prev: AccountFormState, fd: FormData): Promise<AccountFormState> {
  const me = await currentCustomer();
  if (!me) return { error: 'Please sign in again.' };
  if (!me.passwordHash) return { error: 'This account signs in with a connected service, so there is no password to change.' };

  const current = String(fd.get('currentPassword') ?? '');
  const next = String(fd.get('newPassword') ?? '');
  const confirm = String(fd.get('confirmPassword') ?? '');
  if (!current || !next) return { error: 'Enter your current password and a new one.' };
  const parsed = passwordSchema.safeParse(next);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message || 'Choose a stronger password.' };
  if (next !== confirm) return { error: 'The two new passwords do not match.' };
  if (!rateLimit('pw-change:' + me.id, 8, 10 * 60_000).ok) return { error: 'Too many attempts. Wait a few minutes and try again.' };

  const ok = await bcrypt.compare(current, me.passwordHash);
  if (!ok) return { error: 'Current password is wrong.' };

  const hash = await bcrypt.hash(next, BCRYPT_COST);
  await authDb.customer.update({ where: { id: me.id }, data: { passwordHash: hash } });
  revalidatePath('/account/profile');
  return { ok: 'Password updated.' };
}

export async function unlinkProviderAction(_prev: AccountFormState, fd: FormData): Promise<AccountFormState> {
  const me = await currentCustomer();
  if (!me) return { error: 'Please sign in again.' };
  const provider = String(fd.get('provider') ?? '').toLowerCase();
  if (provider !== 'google' && provider !== 'github') return { error: 'Unknown sign-in method.' };

  const accounts = await authDb.customerAccount.findMany({
    where: { customerId: me.id },
    select: { id: true, provider: true },
  });
  const target = accounts.filter((a) => a.provider === provider);
  if (!target.length) return { error: 'That sign-in is not connected.' };

  const methods = (me.passwordHash ? 1 : 0) + new Set(accounts.map((a) => a.provider)).size;
  if (methods <= 1) return { error: 'Add another sign-in method before disconnecting this one.' };

  await authDb.customerAccount.deleteMany({ where: { customerId: me.id, provider } });
  revalidatePath('/account/profile');
  return { ok: provider === 'google' ? 'Google has been disconnected.' : 'GitHub has been disconnected.' };
}

/**
 * Clears any CustomerSession rows, then signs this browser out.
 * Auth.js is JWT here (no adapter), so other devices may stay signed in until their cookie expires (up to 30 days).
 */
export async function signOutAllDevicesAction() {
  const me = await currentCustomer();
  if (!me) redirect('/sign-in');
  await authDb.customerSession.deleteMany({ where: { customerId: me.id } });
  await signOut({ redirectTo: '/sign-in?signedout=1' });
}

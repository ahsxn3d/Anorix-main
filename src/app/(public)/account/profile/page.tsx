import React from 'react';
import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { currentCustomer, oauthAvailability } from '@/auth';
import authDb from '@/lib/auth-db';
import { isAccountTheme } from '@/components/account/theme-boot';
import { ProfileSettings, type NotificationPrefs } from '@/components/account/ProfileSettings';
import { displayAvatarSrc } from '@/lib/avatar';

export const metadata: Metadata = { title: 'Profile' };

function asPrefs(value: unknown): NotificationPrefs {
  const keys = ['orders', 'invoices', 'meetings', 'inbox'] as const;
  const src = value && typeof value === 'object' && !Array.isArray(value) ? (value as Record<string, unknown>) : {};
  const prefs: NotificationPrefs = {};
  for (const key of keys) {
    if (typeof src[key] === 'boolean') prefs[key] = src[key] as boolean;
  }
  return prefs;
}

const LINK_NOTES: Record<string, string> = {
  ok: 'That sign-in is now connected to this account.',
  email: 'Use the same email as this account to connect a sign-in.',
  taken: 'That sign-in is already connected to another Anorix account.',
  error: 'That sign-in could not be connected. Try again in a moment.',
};

export default async function ProfilePage({
  searchParams,
}: {
  searchParams: Promise<{ link?: string }>;
}) {
  const me = await currentCustomer();
  if (!me) redirect('/sign-in?next=/account/profile');
  const { link } = await searchParams;

  const accounts = await authDb.customerAccount.findMany({
    where: { customerId: me.id },
    select: { provider: true },
  });
  const providers = Array.from(new Set(accounts.map((a) => a.provider).filter(Boolean)));

  return (
    <ProfileSettings
      data={{
        name: me.name,
        email: me.email,
        image: displayAvatarSrc(me.image, me.updatedAt),
        phone: me.phone,
        company: me.company,
        country: me.country,
        preferredCurrency: me.preferredCurrency,
        notificationPrefs: asPrefs(me.notificationPrefs),
        theme: isAccountTheme(me.theme) ? me.theme : null,
        hasPassword: Boolean(me.passwordHash),
        providers,
        oauth: oauthAvailability(),
        linkNotice: link && LINK_NOTES[link] ? LINK_NOTES[link] : null,
        deleteRequestedAt: me.deleteRequestedAt ? me.deleteRequestedAt.toISOString() : null,
      }}
    />
  );
}

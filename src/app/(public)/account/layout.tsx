import React from 'react';
import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { currentCustomer } from '@/auth';
import { AccountShell } from '@/components/account/AccountShell';
import { isAccountTheme } from '@/components/account/theme-boot';
import { getCustomerFiles } from '@/lib/account-data';
import { displayAvatarSrc } from '@/lib/avatar';

export const metadata: Metadata = {
  title: { default: 'Your account', template: '%s | Anorix' },
  robots: { index: false },
};

export default async function AccountLayout({ children }: { children: React.ReactNode }) {
  const me = await currentCustomer();
  if (!me) redirect('/sign-in?next=/account');
  const files = await getCustomerFiles(me.id);
  return (
    <>
      <AccountShell
        me={{ name: me.name, email: me.email, image: displayAvatarSrc(me.image, me.updatedAt) }}
        savedTheme={isAccountTheme(me.theme) ? me.theme : null}
        files={files.map((f) => ({ id: f.id, name: f.name, path: f.path }))}
      >
        {children}
      </AccountShell>
    </>
  );
}

import React from 'react';
import { PublicShell } from '@/components/PublicShell';
import { getSiteConfig } from '@/lib/cms';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function PublicLayout({ children }: { children: React.ReactNode }) {
  const site = await getSiteConfig();
  return <PublicShell site={site}>{children}</PublicShell>;
}

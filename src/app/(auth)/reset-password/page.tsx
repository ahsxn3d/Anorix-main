import React from 'react';
import type { Metadata } from 'next';
import { ResetPasswordView } from '@/views/AuthViews';

export const metadata: Metadata = { title: 'Set a new password | Anorix', robots: { index: false }, referrer: 'no-referrer' };

type SP = Promise<Record<string, string | string[] | undefined>>;

export default async function ResetPasswordRoute({ searchParams }: { searchParams: SP }) {
  const t = (await searchParams).token;
  return <ResetPasswordView token={(Array.isArray(t) ? t[0] : t) || ''} />;
}

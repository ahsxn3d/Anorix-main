import React from 'react';
import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { auth, oauthAvailability } from '@/auth';
import { SignUpView } from '@/views/AuthViews';

export const metadata: Metadata = { title: 'Create account | Anorix', robots: { index: false } };

type SP = Promise<Record<string, string | string[] | undefined>>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) || '';
const safeNext = (v: string) => (v.startsWith('/') && !v.startsWith('//') && !v.startsWith('/\\') ? v : '/account');

export default async function SignUpRoute({ searchParams }: { searchParams: SP }) {
  const next = safeNext(one((await searchParams).next));
  if ((await auth())?.user) redirect(next);
  return <SignUpView next={next} oauth={oauthAvailability()} />;
}

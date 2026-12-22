import React from 'react';
import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { auth, oauthAvailability } from '@/auth';
import { SignInView } from '@/views/AuthViews';

export const metadata: Metadata = { title: 'Sign in | Anorix', robots: { index: false } };

const OAUTH_ERRORS: Record<string, string> = {
  AccessDenied: 'That account could not be used to sign in. Make sure its email is verified.',
  OAuthAccountNotLinked: 'This email is already linked to another sign-in method.',
  Configuration: 'That sign-in option is not available right now. Use email for now.',
};

type SP = Promise<Record<string, string | string[] | undefined>>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) || '';
const safeNext = (v: string) => (v.startsWith('/') && !v.startsWith('//') && !v.startsWith('/\\') ? v : '/account');

export default async function SignInRoute({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const next = safeNext(one(sp.next) || one(sp.callbackUrl).replace(/^https?:\/\/[^/]+/, ''));
  if ((await auth())?.user) redirect(next);
  const err = one(sp.error);
  return (
    <SignInView
      next={next}
      oauth={oauthAvailability()}
      notice={
        one(sp.reset) === '1'
          ? 'Password updated. Sign in with the new one.'
          : one(sp.signedout) === '1'
            ? 'You have been signed out of this device.'
            : undefined
      }
      oauthError={err ? OAUTH_ERRORS[err] || 'Sign-in did not go through. Try again.' : undefined}
    />
  );
}

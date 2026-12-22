import React from 'react';
import { notFound } from 'next/navigation';
import { AccountShell } from '@/components/account/AccountShell';
import { InboxView } from '@/components/account/InboxView';
import { PageSkeleton } from '@/components/account/PageSkeleton';
import { devPreview } from '@/lib/devPreview';

export const metadata = { title: 'Inbox preview', robots: { index: false } };

/** Local shot helper. Not for production. Only renders when devPreview() is on. */
export default async function DevInboxPreview({
  searchParams,
}: {
  searchParams: Promise<{ thread?: string; skeleton?: string }>;
}) {
  if (!devPreview()) notFound();
  const { thread, skeleton } = await searchParams;
  if (skeleton === '1') {
    return (
      <AccountShell
        me={{ name: 'Sample client', email: 'sample@example.com', image: null }}
        savedTheme={null}
        files={[]}
      >
        <PageSkeleton kind="inbox" />
      </AccountShell>
    );
  }
  return (
    <AccountShell
      me={{ name: 'Sample client', email: 'sample@example.com', image: null }}
      savedTheme={null}
      files={[]}
    >
      <InboxView
        me={{ name: 'Sample client', email: 'sample@example.com', image: null }}
        threads={[]}
        preview
        initialThread={thread || null}
      />
    </AccountShell>
  );
}

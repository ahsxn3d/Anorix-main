import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import { currentCustomer } from '@/auth';
import { InboxView } from '@/components/account/InboxView';
import { PageSkeleton } from '@/components/account/PageSkeleton';
import { devPreview } from '@/lib/devPreview';
import { getInboxThreads } from '@/lib/account-inbox';
import { getTiers } from '@/lib/cms';

export const metadata: Metadata = { title: 'Inbox' };

async function InboxBody({
  previewParam,
  threadParam,
}: {
  previewParam?: string;
  threadParam?: string;
}) {
  const me = await currentCustomer();
  const preview = previewParam === '1' && devPreview();
  const tiers = await getTiers();
  const threads = me?.email ? await getInboxThreads(me.email, tiers, me.id) : [];
  return (
    <InboxView
      me={{ name: me?.name || null, email: me?.email || '', image: me?.image }}
      threads={threads}
      preview={preview}
      initialThread={threadParam || null}
    />
  );
}

export default async function InboxPage({
  searchParams,
}: {
  searchParams: Promise<{ preview?: string; thread?: string; skeleton?: string }>;
}) {
  const { preview, thread, skeleton } = await searchParams;
  if (skeleton === '1' && devPreview()) return <PageSkeleton kind="inbox" />;
  return (
    <Suspense fallback={<PageSkeleton kind="inbox" />}>
      <InboxBody previewParam={preview} threadParam={thread} />
    </Suspense>
  );
}

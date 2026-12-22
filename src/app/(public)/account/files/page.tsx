import React from 'react';
import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { currentCustomer } from '@/auth';
import { FilesView } from '@/components/account/FilesView';
import { deliveryHistory, filesToTree, getCustomerFiles, getCustomerOrder, latestDelivery } from '@/lib/account-data';

export const metadata: Metadata = { title: 'Files' };

export default async function FilesPage({
  searchParams,
}: {
  searchParams: Promise<{ project?: string }>;
}) {
  const me = await currentCustomer();
  if (!me) redirect('/sign-in?next=/account/files');
  const { project } = await searchParams;
  const key = project?.trim() || null;
  if (key === 'preview') {
    return <FilesView project={key} items={[]} latest={null} history={[]} />;
  }
  const owned = key ? await getCustomerOrder(me.id, key) : null;
  const rows = await getCustomerFiles(me.id, owned?.id ?? (key || null));
  return (
    <FilesView
      project={key}
      items={filesToTree(rows)}
      latest={latestDelivery(rows)}
      history={deliveryHistory(rows)}
    />
  );
}

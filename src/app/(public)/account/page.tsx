import React from 'react';
import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { currentCustomer } from '@/auth';
import { Overview } from '@/components/account/Overview';
import {
  filesToTree,
  getCustomerFiles,
  getCustomerOrders,
  loadTiers,
  mapOrderView,
  pickCurrentOrder,
} from '@/lib/account-data';
import { getCustomerBriefs } from '@/lib/account-briefs';

export const metadata: Metadata = { title: 'Your account' };

export default async function AccountOverview() {
  const me = await currentCustomer();
  if (!me) redirect('/sign-in?next=/account');
  const [orders, files, tiers, briefs] = await Promise.all([
    getCustomerOrders(me.id),
    getCustomerFiles(me.id),
    loadTiers(),
    getCustomerBriefs(me.email),
  ]);
  const current = pickCurrentOrder(orders);
  return (
    <Overview
      me={{ name: me.name, email: me.email, image: me.image }}
      currentOrder={current ? mapOrderView(current, tiers) : null}
      hasBrief={briefs.length > 0}
      files={filesToTree(files)}
    />
  );
}

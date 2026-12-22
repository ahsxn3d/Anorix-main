import React from 'react';
import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { currentCustomer } from '@/auth';
import { OrderList } from '@/components/account/OrderList';
import { devPreview } from '@/lib/devPreview';
import { getCustomerOrders, loadTiers, mapOrderRow } from '@/lib/account-data';

export const metadata: Metadata = { title: 'Orders' };

export default async function OrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ preview?: string }>;
}) {
  const me = await currentCustomer();
  if (!me) redirect('/sign-in?next=/account/orders');
  const { preview } = await searchParams;
  const [orders, tiers] = await Promise.all([getCustomerOrders(me.id), loadTiers()]);
  return <OrderList orders={orders.map((row) => mapOrderRow(row, tiers))} preview={preview === '1' && devPreview()} />;
}

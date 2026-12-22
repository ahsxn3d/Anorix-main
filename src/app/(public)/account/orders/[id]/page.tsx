import React from 'react';
import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { currentCustomer } from '@/auth';
import { devPreview } from '@/lib/devPreview';
import { getCustomerOrder, loadTiers, mapOrderView } from '@/lib/account-data';
import { OrderDetail, OrderNotFound } from '@/components/account/OrderDetail';

export const metadata: Metadata = { title: 'Order' };

export default async function OrderPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const me = await currentCustomer();
  if (!me) redirect('/sign-in?next=/account/orders');
  const { id } = await params;
  const tiers = await loadTiers();
  const tierNames = tiers.map((t) => t.name);

  if (id === 'preview' && devPreview()) {
    return <OrderDetail preview tierNames={tierNames} />;
  }

  const order = await getCustomerOrder(me.id, id);
  if (!order) return <OrderNotFound />;
  return <OrderDetail order={mapOrderView(order, tiers)} tierNames={tierNames} />;
}

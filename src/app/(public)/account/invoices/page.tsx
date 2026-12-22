import React from 'react';
import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { currentCustomer } from '@/auth';
import { InvoiceList } from '@/components/account/InvoiceList';
import { getCustomerInvoices, mapInvoiceView } from '@/lib/account-data';

export const metadata: Metadata = { title: 'Invoices' };

export default async function InvoicesPage() {
  const me = await currentCustomer();
  if (!me) redirect('/sign-in?next=/account/invoices');
  const rows = await getCustomerInvoices(me.id);
  return <InvoiceList invoices={rows.map(mapInvoiceView)} />;
}

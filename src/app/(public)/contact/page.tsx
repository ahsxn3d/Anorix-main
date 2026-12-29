import React from 'react';
import { ContactPage } from '@/views/ContactPage';
import { getSiteConfig, seoMetadata } from '@/lib/cms';
import { currentCustomer } from '@/auth';

export const dynamic = 'force-dynamic';
export const revalidate = 0;
export async function generateMetadata() { return seoMetadata('/contact'); }

export default async function PublicContactRoute() {
  const [site, me] = await Promise.all([getSiteConfig(), currentCustomer()]);
  return <ContactPage site={{ ...site, contactEmail: '' }} prefillName={me?.name} prefillEmail={me?.email} />;
}

import React from 'react';
import { getPublishedProjects, seoMetadata } from '@/lib/cms';
import { DeploymentsPage } from '@/views/DeploymentsPage';

export const dynamic = 'force-dynamic';
export const revalidate = 0;
export async function generateMetadata() { return seoMetadata('/work'); }

export default async function PublicWorkRoute() {
  const products = await getPublishedProjects();
  return <DeploymentsPage products={products} />;
}

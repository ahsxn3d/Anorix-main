import React from 'react';
import { getPublishedProjects, seoMetadata } from '@/lib/cms';
import { DeploymentsPage } from '@/views/DeploymentsPage';

export const dynamic = 'force-dynamic';
export const revalidate = 0;
export async function generateMetadata() { return seoMetadata('/deployments'); }

export default async function PublicDeploymentsRoute() {
  const products = await getPublishedProjects();
  return <DeploymentsPage products={products} />;
}

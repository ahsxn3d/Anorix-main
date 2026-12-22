import React from 'react';
import { seoMetadata } from '@/lib/cms';
import { NichesPage } from '@/views/NichesPage';

export const dynamic = 'force-dynamic';
export const revalidate = 0;
export async function generateMetadata() { return seoMetadata('/niches'); }

export default function PublicNichesRoute() {
  return <NichesPage />;
}

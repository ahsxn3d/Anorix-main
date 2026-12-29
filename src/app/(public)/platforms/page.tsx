import React from 'react';
import { redirect } from 'next/navigation';
import { getPlatformsCms, seoMetadata } from '@/lib/cms';
import { PlatformsPage } from '@/views/PlatformsPage';

export const dynamic = 'force-dynamic';
export const revalidate = 0;
export async function generateMetadata() { return seoMetadata('/platforms'); }

export default async function PublicPlatformsRoute() {
  const items = (await getPlatformsCms()).filter((p) => p.visible === true);
  if (!items.length) redirect('/'); // no live product to list
  return <PlatformsPage items={items} />;
}

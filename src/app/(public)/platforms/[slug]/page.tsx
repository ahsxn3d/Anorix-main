import React from 'react';
import { notFound } from 'next/navigation';
import { getPlatformCms, seoMetadata } from '@/lib/cms';
import { PlatformDetailPage } from '@/views/PlatformDetailPage';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const platform = await getPlatformCms(slug);
  if (!platform || platform.visible !== true) return seoMetadata('/platforms');
  return seoMetadata(`/platforms/${slug}`);
}

export default async function PublicPlatformDetailRoute({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const platform = await getPlatformCms(slug);
  if (!platform || platform.visible !== true) notFound();
  return <PlatformDetailPage platform={platform} />;
}

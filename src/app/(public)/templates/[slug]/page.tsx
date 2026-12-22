import React from 'react';
import { notFound } from 'next/navigation';
import { getTemplateCms, seoMetadata } from '@/lib/cms';
import { TemplateDetailPage } from '@/views/TemplateDetailPage';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return seoMetadata(`/templates/${slug}`);
}

export default async function PublicTemplateDetailRoute({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const item = await getTemplateCms(slug);
  if (!item) notFound();
  return <TemplateDetailPage item={item} />;
}

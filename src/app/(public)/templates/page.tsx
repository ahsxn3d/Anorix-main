import React from 'react';
import { getTemplatesCms, seoMetadata } from '@/lib/cms';
import { TemplatesPage } from '@/views/TemplatesPage';

export const dynamic = 'force-dynamic';
export const revalidate = 0;
export async function generateMetadata() { return seoMetadata('/templates'); }

export default async function PublicTemplatesRoute() {
  return <TemplatesPage items={await getTemplatesCms()} />;
}

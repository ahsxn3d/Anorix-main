import { getFaqs, seoMetadata } from '@/lib/cms';
import React from 'react';
import { getFaqHeaderData } from '@/lib/data';
import { FAQPage } from '@/views/FAQPage';

export const dynamic = 'force-dynamic';
export const revalidate = 0;
export async function generateMetadata() { return seoMetadata('/faq'); }

export default async function PublicFaqRoute() {
  const [faqs, headerConfig] = await Promise.all([
    getFaqs(),
    getFaqHeaderData(),
  ]);

  return (
    <FAQPage
      faqs={faqs}
      headerConfig={headerConfig}
    />
  );
}


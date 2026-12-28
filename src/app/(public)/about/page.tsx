import { getSiteConfig, seoMetadata } from '@/lib/cms';
import React from 'react';
import { getAboutData, getProofMetricsData } from '@/lib/data';
import { AboutPage } from '@/views/AboutPage';

export const dynamic = 'force-dynamic';
export const revalidate = 0;
export async function generateMetadata() { return seoMetadata('/about'); }

export default async function PublicAboutRoute() {
  const [aboutContent, proofMetrics, site] = await Promise.all([
    getAboutData(),
    getProofMetricsData(),
    getSiteConfig(),
  ]);

  return (
    <AboutPage
      aboutContent={aboutContent ? { ...aboutContent, contactEmail: '' } : aboutContent}
      proofMetrics={proofMetrics}
      portfolioUrl={site.portfolioUrl}
    />
  );
}


import React from 'react';
import { notFound, redirect } from 'next/navigation';
import { STUDIO_DEMOS, isPlaceholderProject } from '@/data/studio-demos';
import type { Demo } from '@/data/demos';
import type { DeploymentProduct } from '@/types';
import { getProjectBySlug, getPublishedProjects, seoMetadata } from '@/lib/cms';
import { DemoDetailPage } from '@/views/DemoDetailPage';

function productToDemo(product: DeploymentProduct): Demo {
  return {
    slug: product.slug,
    name: product.title,
    url: product.liveUrl || product.demoUrl || '',
    desc: product.shortDescription,
    stack: product.techStack || [],
    image: product.coverImageUrl || product.thumbnailUrl,
    kind: product.category === 'Concept' ? 'concept' : product.category === 'Demo' ? 'reference' : 'concept',
  };
}

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return seoMetadata(`/project/${slug}`);
}

export default async function PublicProjectDetailRoute({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const studio = STUDIO_DEMOS.find((d) => d.slug === slug);
  if (studio) redirect(studio.href);
  if (isPlaceholderProject({ slug })) redirect('/work');
  const product = await getProjectBySlug(slug);
  if (!product) notFound();
  const published = await getPublishedProjects();
  const index = published.findIndex((item) => item.slug === slug);
  const nextProduct = index >= 0 && published.length > 1
    ? published[(index + 1) % published.length]
    : undefined;
  return <DemoDetailPage demo={productToDemo(product)} next={nextProduct ? productToDemo(nextProduct) : undefined} />;
}

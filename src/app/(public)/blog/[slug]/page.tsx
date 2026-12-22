import React from 'react';
import { notFound } from 'next/navigation';
import { getBlogPost, seoMetadata } from '@/lib/cms';
import { BlogPostPage } from '@/views/BlogPostPage';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = await getBlogPost(slug);
  if (!post) return seoMetadata('/blog');
  return seoMetadata(`/blog/${slug}`);
}

export default async function PublicBlogPostRoute({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = await getBlogPost(slug);
  if (!post) notFound();
  return <BlogPostPage post={post} />;
}

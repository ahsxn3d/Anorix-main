import React from 'react';
import { getBlogPosts, seoMetadata } from '@/lib/cms';
import { BlogPage } from '@/views/BlogPage';

export const dynamic = 'force-dynamic';
export const revalidate = 0;
export async function generateMetadata() { return seoMetadata('/blog'); }

export default async function PublicBlogRoute() {
  const posts = await getBlogPosts();
  return <BlogPage posts={posts} />;
}

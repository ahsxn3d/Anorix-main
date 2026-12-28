// Public work fallback. The 15 study-site placeholders are retired from the live list.
// First-party interactive demos live in studio-demos.ts.
import type { DeploymentProduct } from '../types';
import { studioProducts } from './studio-demos';

export interface Demo {
  slug: string;
  name: string;
  url: string;
  desc: string;
  stack: string[];
  image: string;
  kind?: 'concept' | 'reference';
}

export const DEMOS: Demo[] = studioProducts().map((p) => ({
  slug: p.slug,
  name: p.title,
  url: p.liveUrl || '',
  desc: p.shortDescription,
  stack: p.techStack,
  image: p.thumbnailUrl,
  kind: 'concept',
}));

export function demoProducts(): DeploymentProduct[] {
  return studioProducts();
}

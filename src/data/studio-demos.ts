import type { DeploymentProduct } from '../types';

export const PLACEHOLDER_SLUGS = new Set([
  'abhayrohit-com',
  'worksruthi-com',
  'daikifujita-com',
  'andreas-vision',
  'suho-studio',
  'ysuriadesign-com',
  'ysuriadesign-co',
  'rubenwalma-nl',
  'poulo-site',
  'ntch-design',
  'strike-uno',
  'fabiantjoeaon-com',
  'cuberto-com',
  'hamol-studio',
  'mobius-framer-website',
]);

export type StudioDemo = {
  slug: string;
  title: string;
  href: string;
  desc: string;
  stack: string[];
  poster: string;
};

export const STUDIO_DEMOS: StudioDemo[] = [
  {
    slug: 'orb-lab',
    title: 'Orb Lab',
    href: '/demos/orb-lab',
    desc: 'A live 3D stage. Switch material, light, and motion on the Anorix orb.',
    stack: ['Three.js', 'WebGL'],
    poster: '/demos/orb-lab.svg',
  },
  {
    slug: 'magic-lens',
    title: 'Magic Lens',
    href: '/demos/magic-lens',
    desc: 'Drag a frosted lens across a wireframe to reveal the finished page.',
    stack: ['Canvas', 'Pointer'],
    poster: '/demos/magic-lens.svg',
  },
  {
    slug: 'glass-studio',
    title: 'Glass Studio',
    href: '/demos/glass-studio',
    desc: 'Switch a brand system and tune liquid glass on a live preview.',
    stack: ['CSS', 'Motion'],
    poster: '/demos/glass-studio.svg',
  },
];

export function isPlaceholderProject(p: { slug?: string | null; liveUrl?: string | null; demoUrl?: string | null }) {
  const slug = (p.slug || '').toLowerCase();
  if (PLACEHOLDER_SLUGS.has(slug)) return true;
  const href = `${p.liveUrl || ''} ${p.demoUrl || ''}`;
  return /abhayrohit|worksruthi|daikifujita|andreas\.vision|suho\.studio|ysuriadesign|rubenwalma|poulo\.site|ntch\.design|strike\.uno|fabiantjoeaon|cuberto\.com|hamol\.studio|mobius\.framer/i.test(href);
}

export function studioProducts(): DeploymentProduct[] {
  return STUDIO_DEMOS.map((d, i) => ({
    id: `studio-${d.slug}`,
    slug: d.slug,
    title: d.title,
    category: 'Interactive Demo',
    shortDescription: d.desc,
    thumbnailUrl: d.poster,
    coverImageUrl: d.poster,
    demoUrl: d.href,
    liveUrl: d.href,
    techStack: d.stack,
    isFeatured: true,
    isPublished: true,
    displayOrder: i,
  }));
}

export function workHref(p: { slug: string; liveUrl?: string; demoUrl?: string }) {
  const href = p.liveUrl || p.demoUrl || '';
  if (href.startsWith('/')) return href;
  const studio = STUDIO_DEMOS.find((d) => d.slug === p.slug);
  if (studio) return studio.href;
  return `/project/${p.slug}`;
}

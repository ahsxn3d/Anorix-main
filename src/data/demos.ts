// Work list for the lean v6 site.
// - "concept" entries are Ahsan's own Anorix concept builds (no "Demo" tag of someone else's site).
// - "reference" entries are other people's public sites used as stand-in work until more of his own projects are ready.
//   Those stay tagged "Demo" and link to the original. Stack is only what was detectable from the page, else empty ("not verified").
import type { DeploymentProduct } from '../types';

export interface Demo {
  slug: string;
  name: string;
  url: string;
  desc: string;
  stack: string[];
  image: string;
  kind?: 'concept' | 'reference';
}

export const DEMOS: Demo[] = [
  {
    "slug": "abhayrohit-com",
    "name": "Abhay Rohit",
    "url": "https://abhayrohit.com",
    "desc": "Personal portfolio of a creative product engineer, with a clean menu-led layout.",
    "stack": [
      "Next.js"
    ],
    "image": "/studies/abhayrohit-com.jpg"
  },
  {
    "slug": "worksruthi-com",
    "name": "Sruthi",
    "url": "https://worksruthi.com",
    "desc": "Loud, personal portfolio for a copywriter and artist with giant type.",
    "stack": [
      "Next.js"
    ],
    "image": "/studies/worksruthi-com.jpg"
  },
  {
    "slug": "daikifujita-com",
    "name": "Daiki Fujita",
    "url": "https://daikifujita.com",
    "desc": "Interactive designer portfolio with a dreamy 3D mode.",
    "stack": [
      "Framer"
    ],
    "image": "/studies/daikifujita-com.jpg"
  },
  {
    "slug": "andreas-vision",
    "name": "Andreas Kruszakin",
    "url": "https://andreas.vision",
    "desc": "Design engineer portfolio aimed at founders.",
    "stack": [],
    "image": "/studies/andreas-vision.jpg"
  },
  {
    "slug": "suho-studio",
    "name": "Suho",
    "url": "https://suho.studio",
    "desc": "Showreel-style portfolio for a video editor and sound designer.",
    "stack": [
      "Next.js"
    ],
    "image": "/studies/suho-studio.jpg"
  },
  {
    "slug": "ysuriadesign-com",
    "name": "Yogi Suria",
    "url": "https://ysuriadesign.com",
    "desc": "Solo design partner site for brand, product and motion.",
    "stack": [
      "Framer"
    ],
    "image": "/studies/ysuriadesign-com.jpg"
  },
  {
    "slug": "ysuriadesign-co",
    "name": "Yogi Suria (alt)",
    "url": "https://ysuriadesign.co",
    "desc": "Alternate design-partner site with a different layout.",
    "stack": [],
    "image": "/studies/ysuriadesign-co.jpg"
  },
  {
    "slug": "rubenwalma-nl",
    "name": "Ruben Walma",
    "url": "https://rubenwalma.nl",
    "desc": "Personal portfolio with a bold, minimal grid.",
    "stack": [],
    "image": "/studies/rubenwalma-nl.jpg"
  },
  {
    "slug": "poulo-site",
    "name": "Poulo",
    "url": "https://poulo.site",
    "desc": "Very minimal single-person portfolio.",
    "stack": [
      "Next.js"
    ],
    "image": "/studies/poulo-site.jpg"
  },
  {
    "slug": "ntch-design",
    "name": "NTCH",
    "url": "https://ntch.design",
    "desc": "Design studio site with strong typography.",
    "stack": [
      "Next.js"
    ],
    "image": "/studies/ntch-design.jpg"
  },
  {
    "slug": "strike-uno",
    "name": "Strike",
    "url": "https://strike.uno",
    "desc": "Studio site with punchy motion and big headlines.",
    "stack": [],
    "image": "/studies/strike-uno.jpg"
  },
  {
    "slug": "fabiantjoeaon-com",
    "name": "Fabian Tjoe-A-On",
    "url": "https://fabiantjoeaon.com",
    "desc": "Developer portfolio with playful interaction.",
    "stack": [],
    "image": "/studies/fabiantjoeaon-com.jpg"
  },
  {
    "slug": "cuberto-com",
    "name": "Cuberto",
    "url": "https://cuberto.com",
    "desc": "Agency site known for cursor and hover effects.",
    "stack": [],
    "image": "/studies/cuberto-com.jpg"
  },
  {
    "slug": "hamol-studio",
    "name": "Hamol",
    "url": "https://hamol.studio",
    "desc": "Studio portfolio with a calm, editorial feel.",
    "stack": [
      "Next.js"
    ],
    "image": "/studies/hamol-studio.jpg"
  },
  {
    "slug": "mobius-framer-website",
    "name": "Mobius",
    "url": "https://mobius.framer.website",
    "desc": "Minimal Framer template-style portfolio.",
    "stack": [
      "Framer"
    ],
    "image": "/studies/mobius-framer-website.jpg"
  }
];

export function demoProducts(): DeploymentProduct[] {
  return DEMOS.map((d, i) => ({
    id: (d.kind === 'concept' ? 'concept-' : 'demo-') + d.slug,
    slug: d.slug,
    title: d.name,
    category: (d.kind === 'concept' ? 'Concept' : 'Demo') as DeploymentProduct['category'],
    shortDescription: d.desc,
    thumbnailUrl: d.image,
    coverImageUrl: d.image,
    demoUrl: d.url || undefined,
    liveUrl: d.url || undefined,
    techStack: d.stack,
    sortOrder: i,
  }) as unknown as DeploymentProduct);
}

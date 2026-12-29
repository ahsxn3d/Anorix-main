import type { FAQItem } from '../types';

/** Honest file fallback used when the CMS/database has no published FAQs. No unverified claims. */
export const FAQ_FALLBACK: FAQItem[] = [
  {
    id: 'faq-time',
    category: 'Process',
    question: 'How long does a project take?',
    answer:
      'Standard sites usually take 2–3 weeks, Pro 4–6 weeks, and Premium 8+ weeks. The exact timeline is written into the quote before we start.',
    displayOrder: 1,
    isPublished: true,
  },
  {
    id: 'faq-3d',
    category: '3D',
    question: 'Do I need to supply 3D models, or do you create them in-house?',
    answer:
      'Standard is a marketing or web build with no 3D. Pro, from $3,000, includes one custom 3D hero scene. Standalone or custom 3D experiences are scoped per project. Scenes are built with Three.js / R3F / WebGL and GLSL shaders. If you already have assets, I can optimize and integrate them.',
    displayOrder: 2,
    isPublished: true,
  },
  {
    id: 'faq-price',
    category: 'Pricing',
    question: 'What does a site cost?',
    answer:
      'Starting prices are on the pricing page: Standard from $1,000, Pro from $3,000, and Premium from $7,000. Those are starting points. After a short call you get one fixed price for your exact scope.',
    displayOrder: 3,
    isPublished: true,
  },
  {
    id: 'faq-support',
    category: 'Delivery',
    question: 'What post-launch support do you provide?',
    answer:
      'Standard, Pro, and Premium each include 30 days of complimentary post-launch support.',
    displayOrder: 4,
    isPublished: true,
  },
  {
    id: 'faq-start',
    category: 'Process',
    question: 'How do I start a project?',
    answer:
      'Send a short brief through the contact form, or email me directly. I read every message myself, then we talk and I send one fixed quote before any payment.',
    displayOrder: 5,
    isPublished: true,
  },
  {
    id: 'faq-who',
    category: 'Process',
    question: 'Who does the work?',
    answer:
      'I do. My name is Ahsan. I design and build every site myself, so you talk to the person making it.',
    displayOrder: 6,
    isPublished: true,
  },
  {
    id: 'faq-own',
    category: 'Delivery',
    question: 'Do I own the code?',
    answer:
      'Yes. When the project is done, you own the code and the accounts. I hand them over and stay available to fix early issues.',
    displayOrder: 7,
    isPublished: true,
  },
];

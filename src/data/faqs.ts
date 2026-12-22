import type { FAQItem } from '../types';

/** Honest file fallback used when the CMS/database has no published FAQs. No unverified claims. */
export const FAQ_FALLBACK: FAQItem[] = [
  {
    id: 'faq-start',
    category: 'Process',
    question: 'How do I start a project?',
    answer:
      'Send a short brief through the contact form, or email me directly. I read every message myself, then we talk and I send one fixed quote before any payment.',
    displayOrder: 1,
    isPublished: true,
  },
  {
    id: 'faq-price',
    category: 'Pricing',
    question: 'What does a site cost?',
    answer:
      'Starting prices are on the pricing page: Standard from $1,000, Pro from $3,000, and Premium from $7,000. Those are starting points. After a short call you get one fixed price for your exact scope.',
    displayOrder: 2,
    isPublished: true,
  },
  {
    id: 'faq-who',
    category: 'Process',
    question: 'Who does the work?',
    answer:
      'I do. My name is Ahsan. I am a sixteen-year-old designer and developer, and I design and build every site myself, so you talk to the person making it.',
    displayOrder: 3,
    isPublished: true,
  },
  {
    id: 'faq-time',
    category: 'Process',
    question: 'How long does a project take?',
    answer:
      'Standard sites are usually two to three weeks, Pro four to six weeks, and Premium eight weeks or more. The exact timeline is written into the quote before we start.',
    displayOrder: 4,
    isPublished: true,
  },
  {
    id: 'faq-own',
    category: 'Delivery',
    question: 'Do I own the code?',
    answer:
      'Yes. When the project is done, you own the code and the accounts. I hand them over and stay available to fix early issues.',
    displayOrder: 5,
    isPublished: true,
  },
  {
    id: 'faq-remote',
    category: 'Process',
    question: 'Do you work with clients anywhere?',
    answer:
      'Yes. I work remotely with people worldwide, mostly over email, WhatsApp, and video calls.',
    displayOrder: 6,
    isPublished: true,
  }
];


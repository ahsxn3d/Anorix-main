import { z } from 'zod';

export const EstimateIntentSchema = z.enum(['estimate', 'quote', 'offer', 'final_quote']);

export const EstimateSubmitSchema = z.object({
  type: z.string().trim().max(80).optional().nullable(),
  packageId: z.string().trim().max(80).optional().nullable(),
  pages: z.number().int().min(1).max(30),
  sections: z.number().int().min(1).max(15),
  feats: z.array(z.string().trim().min(1).max(40)).max(20).default([]),
  scenes: z.number().int().min(1).max(6).default(1),
  extras: z.array(z.string().trim().min(1).max(40)).max(20).default([]),
  stack: z.string().trim().max(40).optional().nullable(),
  design: z.string().trim().max(40).optional().nullable(),
  timeline: z.string().trim().max(40).optional().nullable(),
  budget: z.string().trim().max(80).optional().nullable(),
  intent: EstimateIntentSchema,
  offerAmount: z.string().trim().max(40).optional().nullable(),
  name: z.string().trim().min(1).max(120),
  email: z.string().trim().email().max(200),
  phone: z.string().trim().max(40).optional().nullable(),
  company: z.string().trim().max(160).optional().nullable(),
  sourcePage: z.string().trim().max(300).optional().nullable(),
  /** Honeypot. Must be empty. */
  website: z.string().max(200).optional().nullable(),
});

export type EstimateSubmit = z.infer<typeof EstimateSubmitSchema>;

export const QUOTE_STATUSES = ['NEW', 'REVIEWING', 'QUOTED', 'ACCEPTED', 'DECLINED'] as const;
export type QuoteStatus = (typeof QUOTE_STATUSES)[number];

export function quoteStatusLabel(status: string): string {
  const map: Record<string, string> = {
    NEW: 'New',
    REVIEWING: 'Reviewing',
    QUOTED: 'Quoted',
    ACCEPTED: 'Accepted',
    DECLINED: 'Declined',
  };
  return map[status] || status;
}

export function storedIntent(intent: EstimateSubmit['intent']): 'estimate' | 'final_quote' | 'offer' {
  return intent === 'quote' || intent === 'final_quote' ? 'final_quote' : intent;
}

export function intentLabel(intent: string): string {
  if (intent === 'final_quote' || intent === 'quote') return 'Final quote request';
  if (intent === 'offer') return 'Offer';
  return 'Estimate request';
}

import { z } from 'zod';

export const QuoteSubmitSchema = z.object({
  projectType: z.string().min(1).max(64).nullable().optional(),
  essentials: z.array(z.string().min(1).max(64)).max(40).default([]),
  addons: z.array(z.string().min(1).max(64)).max(60).default([]),
  ideas: z.array(z.string().min(1).max(64)).max(20).default([]),
  ideaMode: z.enum(['merge', 'pick_one']).default('merge'),
  ideaText: z.string().max(4000).optional().nullable(),
  name: z.string().trim().min(1).max(120),
  email: z.string().trim().email().max(200),
  phone: z.string().trim().max(40).optional().nullable(),
  contactPref: z.enum(['email', 'whatsapp', 'call']).optional().nullable(),
  company: z.string().trim().max(160).optional().nullable(),
  budgetRange: z.string().trim().max(80).optional().nullable(),
  timeline: z.string().trim().max(80).optional().nullable(),
  referenceLinks: z.string().trim().max(2000).optional().nullable(),
  attachmentName: z.string().trim().max(240).optional().nullable(),
  primaryGoal: z.string().trim().max(80).optional().nullable(),
  contentReady: z.string().trim().max(80).optional().nullable(),
});

export type QuoteSubmit = z.infer<typeof QuoteSubmitSchema>;

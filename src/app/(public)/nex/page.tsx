import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { NEX_ENABLED } from '@/config/flags';
import { NoriPage } from '@/views/NoriPage';

export const metadata: Metadata = {
  title: 'Nex, the Anorix site guide',
  description: 'Meet Nex, the little glass orb who walks you through anorix.dev. Change his mood, glow, glass and size in the playground.',
};

export default function NexRoute() {
  if (!NEX_ENABLED) notFound(); // Operation 1: Nex is parked until Round 2
  return <NoriPage />;
}

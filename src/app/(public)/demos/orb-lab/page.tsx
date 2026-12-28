import { OrbLab } from '@/components/demos/OrbLab';
import { seoMetadata } from '@/lib/cms';

export const dynamic = 'force-dynamic';
export async function generateMetadata() { return seoMetadata('/demos/orb-lab'); }

export default function OrbLabPage() {
  return <OrbLab />;
}

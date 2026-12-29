import { MagicLens } from '@/components/demos/MagicLens';
import { seoMetadata } from '@/lib/cms';

export const dynamic = 'force-dynamic';
export async function generateMetadata() { return seoMetadata('/demos/magic-lens'); }

export default function MagicLensPage() {
  return <MagicLens />;
}

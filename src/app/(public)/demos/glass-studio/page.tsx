import { GlassStudio } from '@/components/demos/GlassStudio';
import { seoMetadata } from '@/lib/cms';

export const dynamic = 'force-dynamic';
export async function generateMetadata() { return seoMetadata('/demos/glass-studio'); }

export default function GlassStudioPage() {
  return <GlassStudio />;
}

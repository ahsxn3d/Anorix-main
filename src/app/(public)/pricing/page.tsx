import { PricingPage } from '@/views/PricingPage';
import { seoMetadata, getTiers } from '@/lib/cms';
import { currentCustomer } from '@/auth';

export const dynamic = 'force-dynamic';
export const revalidate = 0;
export async function generateMetadata() { return seoMetadata('/pricing'); }

export default async function Page() {
  const [tiers, me] = await Promise.all([getTiers(), currentCustomer()]);
  return <PricingPage tiers={tiers} prefillName={me?.name} prefillEmail={me?.email} />;
}

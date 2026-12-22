/**
 * Single source of truth: which payment methods each country can use.
 * Card checkout (Lemon Squeezy / Paddle) works almost everywhere and both show PayPal
 * inside their hosted checkout where PayPal supports the buyer's country.
 * Wise is offered where Wise can send USD cheaply. Pakistan-only rails (JazzCash,
 * Easypaisa, local bank transfer) appear ONLY when Pakistan is selected.
 */
import type { MethodId } from './index';

export const CARD: MethodId[] = ['lemonsqueezy', 'paddle'];
export const PK_ONLY: MethodId[] = ['jazzcash', 'easypaisa', 'bank'];
/** countries where a Wise transfer is offered (ISO 3166-1 alpha-2) */
export const WISE_COUNTRIES = ['US', 'GB', 'CA', 'AU', 'NZ', 'IE', 'DE', 'FR', 'NL', 'BE', 'ES', 'IT', 'PT', 'AT', 'FI', 'SE', 'DK', 'NO', 'CH', 'PL', 'AE', 'SG', 'HK', 'JP', 'IN', 'MY'];

export const COUNTRIES: { code: string; name: string }[] = [
  { code: 'PK', name: 'Pakistan' }, { code: 'US', name: 'United States' }, { code: 'GB', name: 'United Kingdom' },
  { code: 'AE', name: 'United Arab Emirates' }, { code: 'SA', name: 'Saudi Arabia' }, { code: 'CA', name: 'Canada' },
  { code: 'AU', name: 'Australia' }, { code: 'DE', name: 'Germany' }, { code: 'FR', name: 'France' }, { code: 'NL', name: 'Netherlands' },
  { code: 'IE', name: 'Ireland' }, { code: 'ES', name: 'Spain' }, { code: 'IT', name: 'Italy' }, { code: 'SE', name: 'Sweden' },
  { code: 'CH', name: 'Switzerland' }, { code: 'SG', name: 'Singapore' }, { code: 'IN', name: 'India' }, { code: 'MY', name: 'Malaysia' },
  { code: 'JP', name: 'Japan' }, { code: 'NZ', name: 'New Zealand' }, { code: 'QA', name: 'Qatar' }, { code: 'TR', name: 'Türkiye' },
  { code: 'BD', name: 'Bangladesh' }, { code: 'NG', name: 'Nigeria' }, { code: 'ZZ', name: 'Other country' },
];

export function methodsFor(country: string | null | undefined): MethodId[] {
  const c = (country || 'ZZ').toUpperCase();
  if (c === 'PK') return [...CARD, ...PK_ONLY];
  return WISE_COUNTRIES.includes(c) ? [...CARD, 'wise'] : [...CARD];
}

export function isAllowed(country: string | null | undefined, method: string): boolean {
  return methodsFor(country).includes(method as MethodId);
}

const TZ: Record<string, string> = { 'Asia/Karachi': 'PK', 'Asia/Dubai': 'AE', 'Asia/Riyadh': 'SA', 'Europe/London': 'GB', 'Asia/Kolkata': 'IN', 'Asia/Calcutta': 'IN', 'Asia/Singapore': 'SG', 'Asia/Tokyo': 'JP', 'Asia/Dhaka': 'BD', 'Asia/Qatar': 'QA', 'Europe/Istanbul': 'TR', 'Africa/Lagos': 'NG', 'Australia/Sydney': 'AU', 'Australia/Melbourne': 'AU', 'Pacific/Auckland': 'NZ', 'Europe/Berlin': 'DE', 'Europe/Paris': 'FR', 'Europe/Amsterdam': 'NL', 'Europe/Dublin': 'IE', 'Europe/Madrid': 'ES', 'Europe/Rome': 'IT', 'Europe/Stockholm': 'SE', 'Europe/Zurich': 'CH', 'Asia/Kuala_Lumpur': 'MY' };

/** browser guess: timezone first (most reliable for PK), then the locale's region */
export function detectCountry(): string {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (TZ[tz]) return TZ[tz];
    if (tz?.startsWith('America/')) { const r = (navigator.language.split('-')[1] || '').toUpperCase(); return r === 'CA' ? 'CA' : 'US'; }
    const r = (navigator.language.split('-')[1] || '').toUpperCase();
    if (COUNTRIES.some((c) => c.code === r)) return r;
  } catch { /* noop */ }
  return 'ZZ';
}

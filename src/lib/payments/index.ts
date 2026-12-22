// Payment provider abstraction. TEST MODE ONLY until real merchant accounts exist.
// Card providers (Lemon Squeezy / Paddle) are merchants of record and pay out to Payoneer.
// Manual methods show transfer instructions; an admin marks the order paid after checking the transfer.

export type MethodId = 'lemonsqueezy' | 'paddle' | 'wise' | 'jazzcash' | 'easypaisa' | 'bank';

export interface CheckoutInput { kind: 'order' | 'tip'; refId: string; amountCents: number; label: string; email?: string | null }
export type CheckoutResult =
  | { type: 'redirect'; url: string; providerRef: string; simulated: boolean }
  | { type: 'manual'; instructions: ManualInstructions };

export interface ManualInstructions { title: string; lines: { k: string; v: string }[]; note: string }

export const TEST_MODE = process.env.PAYMENTS_LIVE !== 'true'; // stays true unless explicitly switched on

export const METHODS: { id: MethodId; name: string; kind: 'card' | 'manual'; blurb: string }[] = [
  { id: 'lemonsqueezy', name: 'Card via Lemon Squeezy', kind: 'card', blurb: 'Visa, Mastercard, PayPal, Apple Pay. Paid out to Payoneer.' },
  { id: 'paddle', name: 'Card via Paddle', kind: 'card', blurb: 'Cards and PayPal with tax handled. Paid out to Payoneer.' },
  { id: 'wise', name: 'Wise transfer', kind: 'manual', blurb: 'Low-fee international transfer in USD.' },
  { id: 'jazzcash', name: 'JazzCash', kind: 'manual', blurb: 'Mobile wallet, inside Pakistan.' },
  { id: 'easypaisa', name: 'Easypaisa', kind: 'manual', blurb: 'Mobile wallet, inside Pakistan.' },
  { id: 'bank', name: 'Bank transfer', kind: 'manual', blurb: 'Direct deposit to a Pakistani bank account (IBAN).' },
];

const env = (k: string, ph: string) => process.env[k] || ph;

function manual(id: MethodId, ref: string, amountCents: number): ManualInstructions {
  const amt = `$${(amountCents / 100).toFixed(2)} USD`;
  const refLine = { k: 'Reference', v: ref };
  const note = 'Put the reference in the transfer note, then reply to the confirmation email with a screenshot. The order is marked paid once the transfer is checked.';
  switch (id) {
    case 'wise': return { title: 'Pay with Wise', note, lines: [{ k: 'Amount', v: amt }, { k: 'Wise email', v: env('PAY_WISE_EMAIL', 'wise-account@example.com (placeholder)') }, { k: 'Account name', v: env('PAY_ACCOUNT_NAME', 'ACCOUNT HOLDER (placeholder)') }, refLine] };
    case 'jazzcash': return { title: 'Pay with JazzCash', note, lines: [{ k: 'Amount', v: `${amt} (PKR at the day's rate)` }, { k: 'JazzCash number', v: env('PAY_JAZZCASH_NUMBER', '03XX-XXXXXXX (placeholder)') }, { k: 'Account name', v: env('PAY_ACCOUNT_NAME', 'ACCOUNT HOLDER (placeholder)') }, refLine] };
    case 'easypaisa': return { title: 'Pay with Easypaisa', note, lines: [{ k: 'Amount', v: `${amt} (PKR at the day's rate)` }, { k: 'Easypaisa number', v: env('PAY_EASYPAISA_NUMBER', '03XX-XXXXXXX (placeholder)') }, { k: 'Account name', v: env('PAY_ACCOUNT_NAME', 'ACCOUNT HOLDER (placeholder)') }, refLine] };
    default: return { title: 'Bank transfer', note, lines: [{ k: 'Amount', v: amt }, { k: 'Bank', v: env('PAY_BANK_NAME', 'BANK NAME (placeholder)') }, { k: 'Account title', v: env('PAY_ACCOUNT_NAME', 'ACCOUNT HOLDER (placeholder)') }, { k: 'IBAN', v: env('PAY_BANK_IBAN', 'PK00 XXXX 0000 0000 0000 0000 (placeholder)') }, refLine] };
  }
}

async function lemonSqueezy(i: CheckoutInput): Promise<CheckoutResult> {
  const key = process.env.LEMONSQUEEZY_API_KEY, store = process.env.LEMONSQUEEZY_STORE_ID, variant = process.env.LEMONSQUEEZY_VARIANT_ID;
  if (!key || !store || !variant) return simulated('ls', i);
  const r = await fetch('https://api.lemonsqueezy.com/v1/checkouts', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, Accept: 'application/vnd.api+json', 'Content-Type': 'application/vnd.api+json' },
    body: JSON.stringify({ data: { type: 'checkouts', attributes: { custom_price: i.amountCents, test_mode: TEST_MODE,
      product_options: { name: i.label, redirect_url: `${base()}/${i.kind === 'tip' ? 'support?thanks=1&amt=' + i.amountCents / 100 : 'account?paid=' + i.refId}` },
      checkout_data: { email: i.email ?? undefined, custom: { kind: i.kind, ref: i.refId } } },
      relationships: { store: { data: { type: 'stores', id: store } }, variant: { data: { type: 'variants', id: variant } } } } }),
  });
  if (!r.ok) throw new Error(`Lemon Squeezy checkout failed (${r.status})`);
  const j = await r.json();
  return { type: 'redirect', url: j.data.attributes.url, providerRef: j.data.id, simulated: false };
}

async function paddle(i: CheckoutInput): Promise<CheckoutResult> {
  const key = process.env.PADDLE_API_KEY, price = process.env.PADDLE_PRICE_ID;
  if (!key || !price) return simulated('pd', i);
  const host = TEST_MODE ? 'https://sandbox-api.paddle.com' : 'https://api.paddle.com';
  const r = await fetch(`${host}/transactions`, {
    method: 'POST', headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ items: [{ quantity: 1, price: { description: i.label, product_id: process.env.PADDLE_PRODUCT_ID, unit_price: { amount: String(i.amountCents), currency_code: 'USD' } } }], custom_data: { kind: i.kind, ref: i.refId } }),
  });
  if (!r.ok) throw new Error(`Paddle transaction failed (${r.status})`);
  const j = await r.json();
  return { type: 'redirect', url: j.data.checkout?.url, providerRef: j.data.id, simulated: false };
}

function base() { return process.env.NEXT_PUBLIC_APP_URL || process.env.NEXTAUTH_URL || 'http://localhost:3000'; }

// No keys yet: a local test checkout page that simulates success.
function simulated(p: string, i: CheckoutInput): CheckoutResult {
  const ref = `test_${p}_${i.refId}`;
  return { type: 'redirect', url: `/checkout/test?kind=${i.kind}&ref=${i.refId}&p=${p}`, providerRef: ref, simulated: true };
}

export async function startCheckout(method: MethodId, i: CheckoutInput): Promise<CheckoutResult> {
  if (method === 'lemonsqueezy') return lemonSqueezy(i);
  if (method === 'paddle') return paddle(i);
  return { type: 'manual', instructions: manual(method, (i.kind === 'tip' ? 'TIP-' : 'ORD-') + i.refId.slice(-8).toUpperCase(), i.amountCents) };
}

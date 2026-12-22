export type AccountHref =
  | '/account'
  | '/account/orders'
  | '/account/packages'
  | '/account/brief'
  | '/account/invoices'
  | '/account/meetings'
  | '/account/inbox'
  | '/account/files'
  | '/account/profile';

export type AccountNavId =
  | 'overview' | 'orders' | 'packages' | 'brief' | 'invoices'
  | 'meetings' | 'inbox' | 'files' | 'profile';

export type AccountCounts = Partial<Record<AccountNavId, number>>;

export const ACCOUNT_NAV: { id: AccountNavId; href: AccountHref; label: string; nori: string }[] = [
  { id: 'overview', href: '/account', label: 'Overview', nori: 'cd-overview' },
  { id: 'orders', href: '/account/orders', label: 'Orders', nori: 'cd-orders' },
  { id: 'packages', href: '/account/packages', label: 'Packages', nori: 'cd-packages' },
  { id: 'brief', href: '/account/brief', label: 'Brief', nori: 'cd-brief' },
  { id: 'invoices', href: '/account/invoices', label: 'Invoices', nori: 'cd-invoices' },
  { id: 'inbox', href: '/account/inbox', label: 'Inbox', nori: 'cd-inbox' },
  { id: 'meetings', href: '/account/meetings', label: 'Meetings', nori: 'cd-meetings' },
  { id: 'files', href: '/account/files', label: 'Files', nori: 'cd-files' },
  { id: 'profile', href: '/account/profile', label: 'Profile', nori: 'cd-profile' },
];

export const ACCOUNT_GROUPS: { id: string; label: string; items: AccountNavId[] }[] = [
  { id: 'projects', label: 'Projects', items: ['overview', 'orders', 'packages', 'brief'] },
  { id: 'billing', label: 'Billing', items: ['invoices'] },
  { id: 'talk', label: 'Talk', items: ['inbox', 'meetings'] },
  { id: 'account', label: 'Account', items: ['files', 'profile'] },
];

/** Icon rail: six destinations, with Profile pinned as the settings button at the bottom. */
export const RAIL_ITEMS: AccountNavId[] = ['overview', 'orders', 'packages', 'inbox', 'meetings', 'files'];

/** Kova-style dock: four sides + a raised centre Brief, with More opening the rest. */
export const MOBILE_DOCK: AccountNavId[] = ['overview', 'orders', 'inbox'];

export function isAccountCurrent(href: AccountHref, path: string) {
  if (href === '/account') return path === '/account' || path === '/account/';
  return path === href || path.startsWith(href + '/');
}

export function accountTitle(path: string) {
  const clean = path.split('?')[0] || '';
  if (clean === '/account/brief' || clean.startsWith('/account/brief/')) return 'Brief';
  if (clean.startsWith('/account/orders/') && clean !== '/account/orders/') return 'Order';
  const hit = ACCOUNT_NAV.find((n) => isAccountCurrent(n.href, path));
  return hit?.label || 'Account';
}

export function countOf(counts: AccountCounts | undefined, id: AccountNavId) {
  const n = counts?.[id];
  return typeof n === 'number' && n > 0 ? n : 0;
}

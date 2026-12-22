/**
 * Soft client navigation that RouteCurtain can intercept for cover transitions.
 * Falls back to the provided fn (usually router.push) if the curtain is not mounted.
 */
type NavFn = (href: string) => void;

let handler: NavFn | null = null;

export function registerNavigate(fn: NavFn | null) {
  handler = fn;
}

export function softNavigate(href: string, fallback?: NavFn) {
  if (!href) return;
  if (handler) {
    handler(href);
    return;
  }
  fallback?.(href);
}

/** Routes that keep their own shell — no cover transition. */
export function skipTransition(path: string) {
  const p = path.split('?')[0] || '';
  return (
    p === '/account' ||
    p.startsWith('/account/') ||
    p === '/signin' ||
    p.startsWith('/signin/') ||
    p === '/admin' ||
    p.startsWith('/admin/') ||
    p === '/checkout' ||
    p.startsWith('/checkout/')
  );
}

export function isAccountPath(path: string) {
  const p = path.split(/[?#]/)[0] || '';
  return p === '/account' || p.startsWith('/account/');
}

const ENTER_PROFILE = 'ah-enter-profile';

export function markAccountEntry() {
  try { sessionStorage.setItem(ENTER_PROFILE, '1'); } catch { /* */ }
}

export function consumeAccountEntry() {
  try {
    if (sessionStorage.getItem(ENTER_PROFILE) !== '1') return false;
    sessionStorage.removeItem(ENTER_PROFILE);
    return true;
  } catch {
    return false;
  }
}

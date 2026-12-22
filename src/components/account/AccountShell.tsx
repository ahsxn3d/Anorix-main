'use client';

import React, { useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { signOutAction } from '@/lib/auth-actions';
import { Btn } from '@/components/v6/r3/ui';
import { AuthSmoke } from '@/components/site/AuthSmoke';
import { ChamberMark } from '@/components/site/ChamberMark';
import { Wordmark } from '@/components/site/Logo';
import {
  ACCOUNT_NAV,
  ACCOUNT_GROUPS,
  RAIL_ITEMS,
  MOBILE_DOCK,
  accountTitle,
  countOf,
  isAccountCurrent,
  type AccountCounts,
  type AccountHref,
  type AccountNavId,
} from './nav';
import { NAV_ICONS, IcMore, IcClose, IcBrief, IcSearch, IcChevron, IcFolder, IcGear } from './icons';
import { AccountThemeProvider, ThemeSwitch, useAccountTheme, type AccountTheme } from './theme';
import { PageSkeleton, type SkeletonKind } from './PageSkeleton';
import { AccountSmoothScroll } from './AccountSmoothScroll';
import { nexPlacementFor } from '@/components/orb/placement';
import { NEX_ENABLED } from '@/config/flags';
import '@/components/site/auth.css';
import './account.css';


const CdRoot: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className }) => {
  const { theme } = useAccountTheme();
  return <div className={['cd', className].filter(Boolean).join(' ')} data-theme={theme} data-nori-fast>{children}</div>;
};

export type AccountPerson = { name: string | null; email: string; image?: string | null };

export type AccountFile = { id: string; name: string; path: string };

function initialOf(me: AccountPerson) {
  const n = (me.name || me.email || '?').trim();
  return n.charAt(0).toUpperCase();
}

function skeletonKindFor(path: string): SkeletonKind {
  const clean = path.split('?')[0] || '';
  if (clean === '/account' || clean === '/account/') return 'overview';
  if (clean.startsWith('/account/orders/') && clean !== '/account/orders/') return 'order';
  if (clean === '/account/orders' || clean.startsWith('/account/orders/')) return 'orders';
  if (clean.startsWith('/account/packages')) return 'packages';
  if (clean.startsWith('/account/brief')) return 'brief';
  if (clean.startsWith('/account/files')) return 'files';
  if (clean.startsWith('/account/profile')) return 'profile';
  if (clean.startsWith('/account/inbox')) return 'inbox';
  if (clean.startsWith('/account/invoices')) return 'invoices';
  if (clean.startsWith('/account/meetings')) return 'meetings';
  return 'list';
}

function useAccountNavPath() {
  const pathname = usePathname() || '/account';
  const [pending, setPending] = useState<string | null>(null);
  useEffect(() => { setPending(null); }, [pathname]);
  const path = pending ?? pathname;
  const dest = (pending || pathname).split('?')[0] || '';
  const here = pathname.split('?')[0] || '';
  const showSkeleton = !!pending && dest !== here;
  return {
    path,
    mark: (href: string) => setPending(href),
    showSkeleton,
    skeletonKind: skeletonKindFor(pending || pathname),
  };
}

const SignOut: React.FC<{ className?: string }> = ({ className }) => (
  <form action={signOutAction} className={className} data-nori="cd-signout">
    <Btn type="submit" label="Sign out" variant="ghost" size="sm" className="cd-signout" />
  </form>
);

const Badge: React.FC<{ n: number }> = ({ n }) => (n > 0 ? <span className="cd-badge">{n}</span> : null);

const NavList: React.FC<{ path: string; counts?: AccountCounts; onGo?: (href: AccountHref) => void }> = ({ path, counts, onGo }) => (
  <ul className="cd-nav">
    {ACCOUNT_NAV.map((item) => {
      const Icon = NAV_ICONS[item.id];
      const on = isAccountCurrent(item.href, path);
      return (
        <li key={item.id}>
          <Link
            href={item.href}
            className={`cd-link${on ? ' is-on' : ''}`}
            aria-current={on ? 'page' : undefined}
            data-nori={item.nori}
            onClick={() => onGo?.(item.href)}
          >
            <Icon />
            <span>{item.label}</span>
            <Badge n={countOf(counts, item.id)} />
          </Link>
        </li>
      );
    })}
  </ul>
);

const GroupedNav: React.FC<{ path: string; counts?: AccountCounts; onGo?: (href: AccountHref) => void }> = ({ path, counts, onGo }) => (
  <div className="cd-groups">
    {ACCOUNT_GROUPS.map((group) => (
      <section key={group.id} className="cd-group">
        <h2 className="cd-group-h">{group.label}</h2>
        <ul className="cd-group-list">
          {group.items.map((id) => {
            const item = ACCOUNT_NAV.find((n) => n.id === id);
            if (!item) return null;
            const Icon = NAV_ICONS[item.id];
            const on = isAccountCurrent(item.href, path);
            return (
              <li key={id}>
                <Link
                  href={item.href}
                  className={`cd-link${on ? ' is-on' : ''}`}
                  aria-current={on ? 'page' : undefined}
                  data-nori={item.nori}
                  onClick={() => onGo?.(item.href)}
                >
                  <Icon />
                  <span>{item.label}</span>
                  <Badge n={countOf(counts, item.id)} />
                </Link>
              </li>
            );
          })}
        </ul>
      </section>
    ))}
  </div>
);

const BackToSite: React.FC<{ className?: string }> = ({ className }) => (
  <span className="cd-nori" data-nori="cd-back">
    <Btn href="/" label="Back to website" variant="ghost" size="sm" className={className} />
  </span>
);


const matchesFile = (file: AccountFile, query: string) => {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  return file.name.toLowerCase().includes(q) || (file.path || '').toLowerCase().includes(q);
};

const SidebarFiles: React.FC<{ files: AccountFile[]; query: string; onGo: (href: string) => void }> = ({ files, query, onGo }) => {
  const visible = files.filter((file) => matchesFile(file, query));
  if (!files.length) return <p className="cd-tree-empty">No files yet</p>;
  if (!visible.length) return <p className="cd-tree-empty">No matching files</p>;
  return (
    <ul className="cd-tree-list">
      {visible.map((file) => (
        <li key={file.id}>
          <Link
            href="/account/files"
            className="cd-tree-file"
            data-nori="cd-files"
            title={file.path ? `${file.path}/${file.name}` : file.name}
            onClick={() => onGo('/account/files')}
          >
            {file.name}
          </Link>
        </li>
      ))}
    </ul>
  );
};

export const AccountShell: React.FC<{ me: AccountPerson; counts?: AccountCounts; savedTheme?: AccountTheme | null; files?: AccountFile[] | null; children: React.ReactNode }> = ({ me, counts, savedTheme, files, children }) => {
  const { path, mark, showSkeleton, skeletonKind } = useAccountNavPath();
  const [more, setMore] = useState(false);
  const [acct, setAcct] = useState(false);
  const [sideUser, setSideUser] = useState(false);
  const [treeOpen, setTreeOpen] = useState(true);
  const [fileQ, setFileQ] = useState('');
  const [railReady, setRailReady] = useState(false);
  useEffect(() => { setRailReady(true); }, []);
  const [portalEl, setPortalEl] = useState<HTMLElement | null>(null);
  const titleId = useId();
  const acctId = useId();
  const sideUserId = useId();
  const acctRef = useRef<HTMLDivElement>(null);
  const sideUserRef = useRef<HTMLDivElement>(null);
  const pageTitle = accountTitle(path);

  useEffect(() => {
    setPortalEl((document.querySelector('.ah-site') as HTMLElement | null) || document.body);
  }, []);

  useEffect(() => { setMore(false); setAcct(false); setSideUser(false); }, [path]);

  useEffect(() => {
    if (!more && !acct && !sideUser) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setMore(false);
      setAcct(false);
      setSideUser(false);
    };
    const onDoc = (e: MouseEvent) => {
      const t = e.target as Node;
      if (acctRef.current && !acctRef.current.contains(t)) setAcct(false);
      if (sideUserRef.current && !sideUserRef.current.contains(t)) setSideUser(false);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onDoc);
    const prev = document.body.style.overflow;
    if (more) document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onDoc);
      document.body.style.overflow = prev;
    };
  }, [more, acct, sideUser]);

  const first = (me.name || '').trim().split(/\s+/)[0];
  const nexPlace = nexPlacementFor(path);
  const inboxRail = (path.split('?')[0] || '').startsWith('/account/inbox');
  const displayName = (me.name || '').trim() || me.email;

  const chrome = (
    <>
      <div className="cd-bg" aria-hidden="true">
        <AuthSmoke interactive={false} className="ax-smoke cd-smoke" />
      </div>
      <header className="cd-top ax-glass">
        <div className="cd-top-left">
          <Link href="/" className="cd-top-logo" aria-label="Anorix, back to website" data-nori="cd-back">
            <ChamberMark title="Anorix" />
            <Wordmark draw={false} />
          </Link>
          <h1 className="cd-top-title">{pageTitle}</h1>
        </div>
        <div className="cd-top-right">
          <span className="cd-top-back">
            <BackToSite />
          </span>
          <div className="cd-acct" ref={acctRef}>
            <button
              type="button"
              className="cd-acct-btn"
              aria-expanded={acct}
              aria-haspopup="menu"
              aria-controls={acctId}
              aria-label={`Account menu, signed in as ${first || me.email}`}
              data-nori="cd-acct"
              onClick={() => setAcct((v) => !v)}
            >
              {me.image ? <img src={me.image} alt="" /> : <span aria-hidden="true">{initialOf(me)}</span>}
            </button>
            {acct ? (
              <div className="cd-acct-menu cd-menu-glass" id={acctId} role="menu">
                <Link href="/account/profile" role="menuitem" data-nori="cd-profile" onClick={() => { mark('/account/profile'); setAcct(false); }}>Profile</Link>
                <ThemeSwitch compact />
                <SignOut className="cd-acct-out" />
              </div>
            ) : null}
          </div>
        </div>
      </header>
      {NEX_ENABLED ? <span className="cd-nexdock" data-nori-dock data-nex-place={nexPlace.id} aria-hidden="true" /> : null}
      <nav className="cd-dock" aria-label="Account">
        <ul className="cd-dock-bar ax-glass">
          {MOBILE_DOCK.slice(0, 2).map((id) => {
            const item = ACCOUNT_NAV.find((n) => n.id === id)!;
            const Icon = NAV_ICONS[item.id];
            const on = isAccountCurrent(item.href, path);
            return (
              <li key={id}>
                <Link href={item.href} className={`cd-dock-link${on ? ' is-on' : ''}`} aria-current={on ? 'page' : undefined} data-nori={item.nori} onClick={() => mark(item.href)}>
                  <span className="cd-dock-ico"><Icon /></span>
                  <span>{item.label}</span>
                </Link>
              </li>
            );
          })}
          <li>
            <Link href="/account/brief" className={`cd-dock-link cd-dock-mid${path === '/account/brief' || path.startsWith('/account/brief/') ? ' is-on' : ''}`} aria-current={path === '/account/brief' ? 'page' : undefined} data-nori="cd-brief" onClick={() => mark('/account/brief')}>
              <span className="cd-dock-ico"><IcBrief /></span>
              <span>Brief</span>
            </Link>
          </li>
          {MOBILE_DOCK.slice(2).map((id) => {
            const item = ACCOUNT_NAV.find((n) => n.id === id)!;
            const Icon = NAV_ICONS[item.id];
            const on = isAccountCurrent(item.href, path);
            return (
              <li key={id}>
                <Link href={item.href} className={`cd-dock-link${on ? ' is-on' : ''}`} aria-current={on ? 'page' : undefined} data-nori={item.nori} onClick={() => mark(item.href)}>
                  <span className="cd-dock-ico"><Icon /></span>
                  <span>{item.label}</span>
                </Link>
              </li>
            );
          })}
          <li>
            <button type="button" className={`cd-dock-link${more ? ' is-on' : ''}`} aria-expanded={more} aria-controls={titleId} data-nori="cd-more" onClick={() => setMore(true)}>
              <span className="cd-dock-ico"><IcMore /></span>
              <span>More</span>
            </button>
          </li>
        </ul>
      </nav>

      {more ? (
        <div className="cd-draw" role="dialog" aria-modal="true" aria-labelledby={titleId}>
          <button type="button" className="cd-draw-bg" aria-label="Close menu" onClick={() => setMore(false)} />
          <div className="cd-draw-sheet cd-menu-glass">
            <div className="cd-draw-top">
              <h2 id={titleId}>Account</h2>
              <button type="button" className="cd-draw-x" aria-label="Close" data-nori="cd-more" onClick={() => setMore(false)}><IcClose /></button>
            </div>
            <NavList path={path} counts={counts} onGo={(href) => { mark(href); setMore(false); }} />
            <div className="cd-user">
              <div className="cd-avatar" aria-hidden="true">
                {me.image ? <img src={me.image} alt="" /> : <span>{initialOf(me)}</span>}
              </div>
              <div className="cd-user-meta">
                <strong>{first || me.email}</strong>
                {first ? <span>{me.email}</span> : null}
              </div>
            </div>
            <BackToSite className="cd-draw-back" />
            <SignOut />
          </div>
        </div>
      ) : null}
    </>
  );

  return (
    <AccountThemeProvider savedTheme={savedTheme}>
    <CdRoot className={railReady ? 'is-rail-ready' : undefined}>
      <aside className={`cd-side${inboxRail ? ' is-collapsed' : ''}${railReady ? ' is-rail-ready' : ''}`} aria-label="Account">
        <nav className="cd-rail ax-glass" aria-label="Quick links">
          <Link href="/account" className="cd-rail-logo" aria-label="Overview" data-nori="cd-overview" onClick={() => mark('/account')}>
            <ChamberMark title="Anorix" />
          </Link>
          <ul className="cd-rail-list">
            {RAIL_ITEMS.map((id) => {
              const item = ACCOUNT_NAV.find((n) => n.id === id)!;
              const Icon = NAV_ICONS[item.id as AccountNavId];
              const on = isAccountCurrent(item.href, path);
              return (
                <li key={id}>
                  <Link
                    href={item.href}
                    className={`cd-rail-btn${on ? ' is-on' : ''}`}
                    aria-current={on ? 'page' : undefined}
                    aria-label={item.label}
                    title={item.label}
                    data-nori={item.nori}
                    onClick={() => mark(item.href)}
                  >
                    <Icon />
                  </Link>
                </li>
              );
            })}
          </ul>
          <span className="cd-rail-mark">Anorix</span>
          <Link
            href="/account/profile"
            className={`cd-rail-set${isAccountCurrent('/account/profile', path) ? ' is-on' : ''}`}
            aria-label="Profile and settings"
            title="Settings"
            data-nori="cd-profile"
            onClick={() => mark('/account/profile')}
          >
            <IcGear />
          </Link>
        </nav>

        <div className="cd-pane-slot" aria-hidden={inboxRail || undefined}>
        <div className="cd-pane ax-glass">
          <div className="cd-pane-user" ref={sideUserRef}>
            <div className="cd-avatar" aria-hidden="true">
              {me.image ? <img src={me.image} alt="" /> : <span>{initialOf(me)}</span>}
            </div>
            <div className="cd-pane-user-meta">
              <button
                type="button"
                className="cd-pane-user-btn"
                aria-expanded={sideUser}
                aria-haspopup="menu"
                aria-controls={sideUserId}
                data-nori="cd-acct"
                onClick={() => setSideUser((v) => !v)}
              >
                <span>{displayName}</span>
                <IcChevron />
              </button>
              {first ? <p className="cd-pane-email">{me.email}</p> : null}
            </div>
            {sideUser ? (
              <div className="cd-acct-menu cd-menu-glass" id={sideUserId} role="menu">
                <Link href="/account/profile" role="menuitem" data-nori="cd-profile" onClick={() => { mark('/account/profile'); setSideUser(false); }}>Profile</Link>
                <ThemeSwitch compact />
                <SignOut className="cd-acct-out" />
              </div>
            ) : null}
          </div>

          <GroupedNav path={path} counts={counts} onGo={mark} />

          <div className="cd-pane-foot">
            <label className="cd-search" data-nori="cd-files">
              <IcSearch />
              <input
                type="search"
                value={fileQ}
                onChange={(e) => setFileQ(e.target.value)}
                placeholder="Search"
                aria-label="Search files"
              />
            </label>
            <div className="cd-tree">
              <button
                type="button"
                className="cd-tree-toggle"
                aria-expanded={treeOpen}
                data-nori="cd-files"
                onClick={() => setTreeOpen((v) => !v)}
              >
                <span className={`cd-tree-ch${treeOpen ? ' is-open' : ''}`}><IcChevron /></span>
                <IcFolder />
                <span>Files</span>
              </button>
              {treeOpen ? (
                <SidebarFiles files={files ?? []} query={fileQ} onGo={mark} />
              ) : null}
            </div>
          </div>
        </div>
        </div>
      </aside>

      <div className="cd-body">
        <div className="cd-body-scroll">
          {showSkeleton ? <PageSkeleton kind={skeletonKind} /> : children}
        </div>
      </div>
      <AccountSmoothScroll />

      {portalEl ? createPortal(chrome, portalEl) : null}
    </CdRoot>
    </AccountThemeProvider>
  );
};

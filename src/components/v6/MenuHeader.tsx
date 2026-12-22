'use client';
import type { PublicConfig } from '@/lib/cms-types';
/**
 * Menu header + 3-column Abhay Rohit curtain-slide full-screen editorial Menu:
 * - Fixed non-shifting header bar (Logo left, Sign in / Account + Contact + Menu right)
 * - Hovering Menu opens the fixed, non-shifting frosted-glass quick mega-menu below the header
 * - Clicking Menu slides down the opaque warm-cream (#fffde2) 3-column editorial curtain from the top edge
 *   and slides straight back up on × Close (curtain lift)
 */
import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Wordmark } from '../site/Logo';
import { ChamberMark } from '../site/ChamberMark';
import { softNavigate } from '../site/navigate';
import { lenisInstance } from '../SmoothScroll';
import { useCursorTiltPreview, type TiltPreviewData } from '../site/CursorTiltPreview';
import './menu-header.css';
import './header-acct.css';

const LINKS = [
  { href: '/', label: 'Home', note: 'Start here', img: '/menu/home.webp' },
  { href: '/deployments', label: 'Work', note: 'Selected work', img: '/menu/work.webp' },
  { href: '/pricing', label: 'Pricing', note: 'Clear starting prices', img: '/menu/pricing.webp' },
  { href: '/about', label: 'About', note: 'Who builds your site', img: '/menu/about.webp' },
  { href: '/contact', label: 'Contact', note: 'Tell me about your project', img: '/menu/contact.webp' },
];

const SELECTED_PROJECTS = [
  {
    num: '01',
    title: 'Founder Launch Site',
    sub: 'Marketing · Next.js & 3D',
    href: '/deployments',
    img: '/portals/portal-main.jpg',
  },
  {
    num: '02',
    title: 'Client Portal & Billing',
    sub: 'Web App · Auth & Stripe',
    href: '/deployments',
    img: '/studies/abhayrohit-com.jpg',
  },
  {
    num: '03',
    title: 'Interactive Product Stage',
    sub: '3D Motion · WebGL',
    href: '/deployments',
    img: '/portals/portal-side-1.jpg',
  },
  {
    num: '04',
    title: 'Studio Editorial System',
    sub: 'Brand & Typography',
    href: '/deployments',
    img: '/studies/ntch-design.jpg',
  },
  {
    num: '05',
    title: 'Direct Storefront Engine',
    sub: 'Commerce · Custom Checkout',
    href: '/deployments',
    img: '/studies/strike-uno.jpg',
  },
];

const FALLBACK_EMAIL = 'ahsxn3d@gmail.com';
const FALLBACK_SOCIALS = [
  { label: 'WhatsApp', href: 'https://wa.me/923284992759' },
  { label: 'Fiverr', href: 'https://www.fiverr.com/ahsxn_dev' },
  { label: 'Dribbble', href: 'https://dribbble.com/ahsxn_dev' },
  { label: 'X', href: 'https://x.com/Ahsanwebdesign' },
];
const SOCIAL_META: Record<string, TiltPreviewData> = {
  X: {
    handle: '@Ahsanwebdesign',
    badge: 'X / Twitter',
    title: 'Ahsan on X',
    subtitle: 'Build logs, UI motion studies & design drops.',
    accent: '#ff6b4c',
    glow: 'rgba(255, 107, 76, 0.34)',
  },
  Dribbble: {
    handle: 'dribbble.com/ahsxn_dev',
    badge: 'Shots',
    title: 'Dribbble Portfolio',
    subtitle: 'Interactive concepts, glass UI & 3D studies.',
    accent: '#ea4c89',
    glow: 'rgba(234, 76, 137, 0.32)',
  },
  Fiverr: {
    handle: 'fiverr.com/ahsxn_dev',
    badge: 'Packages',
    title: 'Fiverr Studio',
    subtitle: 'Fixed-scope website & front-end gigs.',
    accent: '#44c5ab',
    glow: 'rgba(68, 197, 171, 0.32)',
  },
  WhatsApp: {
    handle: 'Direct chat',
    badge: 'Fast reply',
    title: 'Message on WhatsApp',
    subtitle: 'Quick scope check directly with Ahsan.',
    accent: '#44c5ab',
    glow: 'rgba(68, 197, 171, 0.30)',
  },
};

const isHere = (path: string, href: string) =>
  href === '/' ? path === '/' : path === href || path.startsWith(href + '/');

export const MenuHeader: React.FC<{ site?: PublicConfig }> = ({ site }) => {
  const EMAIL = site?.contactEmail || FALLBACK_EMAIL;
  const SOCIALS = site?.socialLinks?.length
    ? site.socialLinks.map((l) => ({ label: l.label, href: l.url }))
    : FALLBACK_SOCIALS.map((s) =>
        s.label === 'WhatsApp' && site?.whatsApp ? { ...s, href: site.whatsApp } : s
      );

  const path = usePathname() || '/';
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [megaOpen, setMegaOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [activeProject, setActiveProject] = useState(0);
  const [hoveredNav, setHoveredNav] = useState(-1);
  const [navThumbPos, setNavThumbPos] = useState({ x: 0, y: 0 });
  const [me, setMe] = useState<{ initial: string; label: string; image?: string | null } | null>(null);

  const btn = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const megaTimer = useRef<number>(0);
  const { bind: bindPreview, portal: previewPortal } = useCursorTiltPreview();

  const openMega = () => {
    if (open) return;
    window.clearTimeout(megaTimer.current);
    setMegaOpen(true);
  };
  const closeMegaSoon = () => {
    window.clearTimeout(megaTimer.current);
    megaTimer.current = window.setTimeout(() => setMegaOpen(false), 160);
  };

  useEffect(() => {
    let last = window.scrollY;
    let raf = 0;
    const on = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const y = window.scrollY;
        if (Math.abs(y - last) > 6) {
          const hide = y > last && y > 120;
          setHidden(hide);
          if (hide) setMegaOpen(false);
          last = y;
        }
      });
    };
    window.addEventListener('scroll', on, { passive: true });
    return () => {
      window.removeEventListener('scroll', on);
      cancelAnimationFrame(raf);
    };
  }, []);

  useEffect(() => {
    const html = document.documentElement;
    html.classList.toggle('v6-menu-open', open);
    if (open) setMegaOpen(false);
    try {
      if (open) lenisInstance?.stop?.();
      else lenisInstance?.start?.();
    } catch {
      /* optional */
    }
    if (!open) return;
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        btn.current?.focus();
      }
      if (e.key === 'Tab' && panel.current) {
        const f = Array.from(panel.current.querySelectorAll<HTMLElement>('a, button'));
        if (!f.length) return;
        if (e.shiftKey && document.activeElement === f[0]) {
          e.preventDefault();
          f[f.length - 1].focus();
        } else if (!e.shiftKey && document.activeElement === f[f.length - 1]) {
          e.preventDefault();
          f[0].focus();
        }
      }
    };
    window.addEventListener('keydown', key);
    const t = window.setTimeout(() => closeBtnRef.current?.focus({ preventScroll: true }), 420);
    return () => {
      window.removeEventListener('keydown', key);
      clearTimeout(t);
    };
  }, [open]);

  useEffect(() => {
    setOpen(false);
    setMegaOpen(false);
    setHoveredNav(-1);
  }, [path]);

  useEffect(() => {
    let live = true;
    fetch('/api/auth/session', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((s: { user?: { name?: string | null; email?: string | null; image?: string | null } } | null) => {
        if (!live) return;
        const label = s?.user?.name || s?.user?.email || '';
        setMe(s?.user ? { initial: label.trim().charAt(0), label, image: s.user.image || null } : null);
      })
      .catch(() => {
        if (live) setMe(null);
      });
    return () => {
      live = false;
    };
  }, [path]);

  useEffect(
    () => () => {
      window.clearTimeout(megaTimer.current);
      document.documentElement.classList.remove('v6-menu-open');
    },
    []
  );

  const go = (href: string) => {
    if (open) setOpen(false);
    setMegaOpen(false);
    if (href === path) return;
    softNavigate(href, (h) => router.push(h));
  };

  const onContact = path === '/contact';
  const currentProj = SELECTED_PROJECTS[activeProject] || SELECTED_PROJECTS[0];

  const handleNavMove = (e: React.MouseEvent<HTMLAnchorElement>) => {
    setNavThumbPos({ x: e.clientX + 26, y: e.clientY - 46 });
  };

  return (
    <>
      <header className={`v6h ${hidden && !open ? 'is-hidden' : ''} ${open ? 'is-open' : ''}`}>
        <div className="v6h-bar">
          <Link
            href="/"
            className="v6h-logo"
            aria-label="Anorix home"
            onClick={(e) => {
              e.preventDefault();
              go('/');
            }}
          >
            <ChamberMark title="Anorix" />
            <Wordmark />
          </Link>
          <div className="v6h-right">
            {me ? (
              <Link
                href="/account"
                className="r3-edge v6h-acct is-in"
                aria-label={`Your account, signed in as ${me.label}`}
                title="Your account"
              >
                {me.image ? (
                  <span className="v6h-acct-i" aria-hidden="true">
                    <img
                      src={me.image}
                      alt=""
                      onError={() => setMe((cur) => (cur ? { ...cur, image: null } : cur))}
                    />
                  </span>
                ) : me.initial ? (
                  <span className="v6h-acct-i" aria-hidden="true">
                    {me.initial}
                  </span>
                ) : (
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <circle cx="12" cy="8" r="4" />
                    <path d="M4 20.5c1.6-3.6 4.6-5.5 8-5.5s6.4 1.9 8 5.5" />
                  </svg>
                )}
              </Link>
            ) : (
              <Link href="/sign-in" className="r3-edge v6h-pill v6h-signin" onClick={(e) => { e.preventDefault(); go('/sign-in'); }}>
                <span className="v6h-pill-fill" aria-hidden="true" />
                <span className="v6h-pill-txt">
                  <span>Sign in</span>
                  <span aria-hidden="true">Get in</span>
                </span>
              </Link>
            )}
            <Link
              href="/contact"
              className={`r3-edge v6h-pill ${onContact ? 'is-active' : ''}`}
              aria-current={onContact ? 'page' : undefined}
              onClick={(e) => {
                e.preventDefault();
                go('/contact');
              }}
            >
              <span className="v6h-pill-fill" aria-hidden="true" />
              <span className="v6h-dot" aria-hidden="true" />
              <span className="v6h-pill-txt">
                <span>Contact</span>
                <span aria-hidden="true">{onContact ? 'You are here' : 'Say hello'}</span>
              </span>
            </Link>
            <button
              ref={btn}
              type="button"
              className="r3-edge v6h-menu v6h-menu--beam"
              aria-expanded={open}
              aria-controls="v6-menu"
              aria-label={open ? 'Close menu' : 'Open menu'}
              onMouseEnter={openMega}
              onMouseLeave={closeMegaSoon}
              onClick={() => {
                setMegaOpen(false);
                setOpen((o) => !o);
              }}
            >
              <span className="v6h-menu-txt" aria-hidden="true">
                <span>Menu</span>
                <span>Close</span>
              </span>
              <span className="v6h-burger" aria-hidden="true">
                <i />
                <i />
              </span>
            </button>
          </div>
        </div>

        {/* Fixed, non-shifting frosted hover mega-menu below the header */}
        <div
          className={`v6h-mega ${megaOpen && !open ? 'is-open' : ''}`}
          aria-hidden={!megaOpen || open}
          onMouseEnter={openMega}
          onMouseLeave={closeMegaSoon}
        >
          <div className="v6h-mega-head">
            <span className="v6h-mega-eyebrow">Quick navigation</span>
            <span className="v6h-mega-hint">Click Menu for full view</span>
          </div>
          <ul className="v6h-mega-list">
            {LINKS.map((l, i) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  className={`v6h-mega-link ${isHere(path, l.href) ? 'is-here' : ''}`}
                  onClick={(e) => {
                    e.preventDefault();
                    go(l.href);
                  }}
                >
                  <span className="v6h-mega-num">0{i + 1}</span>
                  <span className="v6h-mega-meta">
                    <b>{l.label}</b>
                    <small>{l.note}</small>
                  </span>
                  <span className="v6h-mega-arr" aria-hidden="true">
                    →
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <div className="v6h-mega-foot">
            <span className="v6h-mega-status">
              <i aria-hidden="true" />
              Available for new builds
            </span>
            <Link
              href="/account"
              className="v6h-mega-client"
              onClick={(e) => {
                e.preventDefault();
                go('/account');
              }}
            >
              Client sign-in →
            </Link>
          </div>
        </div>
      </header>

      {/* 3-Layer staggered curtain open/close backdrop layers (ink -> coral -> flat #fffde2 cream) */}
      <div className={`ax-curtain-layer ax-curtain-layer--ink ${open ? 'is-open' : ''}`} aria-hidden="true" />
      <div className={`ax-curtain-layer ax-curtain-layer--coral ${open ? 'is-open' : ''}`} aria-hidden="true" />

      {/* PIECE 1: Full-screen pure flat warm-cream 3-column curtain-slide menu */}
      <div
        id="v6-menu"
        ref={panel}
        className={`ax-curtain ${open ? 'is-open' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-label="Site menu"
        aria-hidden={!open}
      >
        <div className="ax-curtain-shell">
          {/* Top bar: × Close left, tagline centered, Pakistan · UTC+5 right */}
          <div className="ax-curtain-top">
            <button
              ref={closeBtnRef}
              type="button"
              className="ax-curtain-close"
              tabIndex={open ? 0 : -1}
              onClick={() => {
                setOpen(false);
                btn.current?.focus();
              }}
            >
              <span className="ax-curtain-x-icon" aria-hidden="true"><i /><i /></span>
              <span>Close</span>
            </button>
            <p className="ax-curtain-tagline">Design-led. Engineered to ship.</p>
            <span className="ax-curtain-tz">Pakistan · UTC+5</span>
          </div>

          {/* 3-Column main editorial grid */}
          <div className="ax-curtain-grid">
            {/* Left Column: Massive stacked primary nav */}
            <nav
              className="ax-curtain-nav"
              aria-label="Primary navigation"
              onMouseLeave={() => setHoveredNav(-1)}
            >
              {LINKS.map((l, i) => {
                const active = isHere(path, l.href);
                const hot = hoveredNav === i;
                return (
                  <Link
                    key={l.href}
                    href={l.href}
                    tabIndex={open ? 0 : -1}
                    className={`ax-curtain-link ${active ? 'is-here' : ''} ${hot ? 'is-hot' : ''}`}
                    aria-current={active ? 'page' : undefined}
                    onMouseEnter={(e) => {
                      setHoveredNav(i);
                      handleNavMove(e);
                    }}
                    onMouseMove={handleNavMove}
                    onFocus={() => setHoveredNav(i)}
                    onClick={(e) => {
                      e.preventDefault();
                      go(l.href);
                    }}
                  >
                    <span className="ax-curtain-dot" aria-hidden="true" />
                    <span className="ax-curtain-label">{l.label}</span>
                  </Link>
                );
              })}

              <Link
                href="/account"
                tabIndex={open ? 0 : -1}
                className="ax-curtain-client"
                onClick={(e) => {
                  e.preventDefault();
                  go('/account');
                }}
              >
                Client sign-in <span aria-hidden="true">→</span>
              </Link>
            </nav>

            {/* Middle Column: SELECTED PROJECTS with coral left-to-right strikethrough */}
            <section className="ax-curtain-projects" aria-label="Selected projects">
              <p className="ax-curtain-eyebrow">SELECTED PROJECTS</p>
              <ul className="ax-curtain-proj-list">
                {SELECTED_PROJECTS.map((proj, idx) => {
                  const isActive = activeProject === idx;
                  return (
                    <li key={proj.num}>
                      <Link
                        href={proj.href}
                        tabIndex={open ? 0 : -1}
                        className={`ax-curtain-proj ${isActive ? 'is-active' : ''}`}
                        onMouseEnter={() => setActiveProject(idx)}
                        onFocus={() => setActiveProject(idx)}
                        onClick={(e) => {
                          e.preventDefault();
                          go(proj.href);
                        }}
                      >
                        <span className="ax-curtain-proj-title">
                          <span>{proj.title}</span>
                        </span>
                        <span className="ax-curtain-proj-sub">{proj.sub}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </section>

            {/* Right Column: Large visual preview */}
            <aside className="ax-curtain-preview" aria-label="Project preview">
              <div className="ax-curtain-frame">
                {SELECTED_PROJECTS.map((proj, idx) => (
                  <img
                    key={proj.num}
                    src={proj.img}
                    alt={proj.title}
                    className={`ax-curtain-img ${activeProject === idx ? 'is-on' : ''}`}
                    loading="eager"
                  />
                ))}
              </div>
              <div className="ax-curtain-caption">
                <span className="ax-curtain-cap-left">
                  {currentProj.num} — {currentProj.title}
                </span>
                <Link
                  href="/deployments"
                  tabIndex={open ? 0 : -1}
                  className="ax-curtain-cap-link"
                  onClick={(e) => {
                    e.preventDefault();
                    go('/deployments');
                  }}
                >
                  View work →
                </Link>
              </div>
            </aside>
          </div>

          {/* Bottom Area: Massive centered ANORIX wordmark + bottom meta bar */}
          <div className="ax-curtain-foot">
            <div className="ax-curtain-wordmark" aria-hidden="true">
              <svg viewBox="0 0 1200 170" preserveAspectRatio="xMidYMid meet">
                <text x="600" y="148" textAnchor="middle">
                  ANORIX
                </text>
              </svg>
            </div>
            <div className="ax-curtain-bottom">
              <span className="ax-curtain-avail">
                <i aria-hidden="true" />
                Available for new builds
              </span>
              <ul className="ax-curtain-socials">
                {SOCIALS.map((s) => {
                  const meta = SOCIAL_META[s.label] || {
                    handle: s.label,
                    badge: 'Link',
                    title: s.label,
                    subtitle: 'Open external profile',
                    accent: '#ff6b4c',
                    glow: 'rgba(255,107,76,0.3)',
                  };
                  return (
                    <li key={s.label}>
                      <a
                        href={s.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        tabIndex={open ? 0 : -1}
                        className="ax-curtain-social-link"
                        {...bindPreview(meta)}
                      >
                        {s.label}
                      </a>
                    </li>
                  );
                })}
              </ul>
              <a
                href={`mailto:${EMAIL}`}
                tabIndex={open ? 0 : -1}
                className="ax-curtain-email"
              >
                {EMAIL}
              </a>
            </div>
          </div>
        </div>

        {/* Cursor-following compact preview thumbnail for hovered Left Column nav link */}
        <div
          className={`ax-curtain-thumb ${open && hoveredNav >= 0 ? 'is-on' : ''}`}
          style={{
            transform: `translate3d(${navThumbPos.x}px, ${navThumbPos.y}px, 0)`,
          }}
          aria-hidden="true"
        >
          {hoveredNav >= 0 && LINKS[hoveredNav] ? (
            <img src={LINKS[hoveredNav].img} alt="" />
          ) : null}
        </div>
      </div>

      {previewPortal}
    </>
  );
};


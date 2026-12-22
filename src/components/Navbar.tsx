'use client';

import { ThemeToggle } from './site/ThemeToggle';
import { Wordmark } from './site/Logo';
import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { createPortal } from 'react-dom';
import { Page } from '../types';
import { sound } from '../utils/audio';
import { softNavigate } from './site/navigate';
import { loadGsap } from './site/gsap';
import { RollLabel } from './site/RollLabel';
import './site/mega-menu.css';
import './site/curtain-menu.css';
import { lenisInstance } from './SmoothScroll';


type LinkItem = { id: string; label: string; href: string; blurb: string };
type Group = { id: string; label: string; links: LinkItem[] };

const GROUPS: Group[] = [
  {
    id: 'products',
    label: 'Products',
    links: [
      { id: 'cosmos', label: 'Cosmos', href: '/contact?interest=cosmos', blurb: 'Ask about Cosmos' },
      { id: 'ailab', label: 'AI Lab', href: '/contact?interest=ai-lab', blurb: 'Ask about AI Lab' },
      { id: 'norex', label: 'Norex', href: '/contact?interest=norex', blurb: 'Ask about Norex' },
      { id: 'jarvis', label: 'Jarvis', href: '/contact?interest=jarvis', blurb: 'Ask about Jarvis' },
      { id: 'pricing', label: 'Pricing', href: '/pricing', blurb: 'Packages and estimate' },
    ],
  },
  {
    id: 'company',
    label: 'Company',
    links: [
      { id: 'work', label: 'Work', href: '/deployments', blurb: 'Selected projects' },
      { id: 'about', label: 'About', href: '/about', blurb: 'Who builds Anorix' },
      { id: 'help', label: 'FAQ', href: '/faq', blurb: 'Common questions' },
      { id: 'contact', label: 'Contact', href: '/contact', blurb: 'Start a conversation' },
    ],
  },
];

interface NavbarProps {
  currentPage?: Page;
  setCurrentPage?: (page: Page) => void;
}

const pad = (n: number) => String(n).padStart(2, '0');
const HOVER_OPEN_MS = 0;
const HOVER_CLOSE_MS = 200;
const MORPH_DUR = 0.45;

export const Navbar: React.FC<NavbarProps> = ({ setCurrentPage }) => {
  const pathname = usePathname();
  const router = useRouter();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [curtainVisible, setCurtainVisible] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [openGroup, setOpenGroup] = useState<string | null>(null);
  const [mobileGroup, setMobileGroup] = useState<string | null>('products');

  const barRef = useRef<HTMLDivElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const shellRef = useRef<HTMLDivElement>(null);
  const triggerRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const openTimer = useRef<number | null>(null);
  const closeTimer = useRef<number | null>(null);
  const prevRect = useRef<{ x: number; w: number; h: number } | null>(null);
  const firstOpen = useRef(true);
  const curtainRef = useRef<HTMLDivElement>(null);
  const curtainCloseRef = useRef<HTMLButtonElement>(null);
  const curtainTl = useRef<{ kill: () => void; reverse?: () => void; progress?: () => number } | null>(null);
  const lastFocusRef = useRef<HTMLElement | null>(null);


  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

    /* Curtain open/close choreography + scroll lock + focus trap */
  useEffect(() => {
    const root = curtainRef.current;
    if (!root) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const layers = Array.from(root.querySelectorAll<HTMLElement>('.ah-curtain-layer'));
    const reveals = Array.from(root.querySelectorAll<HTMLElement>('.ah-curtain-reveal'));
    const chrome = Array.from(root.querySelectorAll<HTMLElement>('.ah-curtain-chrome, .ah-curtain-foot'));
    let cancelled = false;

    const lockScroll = (on: boolean) => {
      document.documentElement.classList.toggle('ah-curtain-locked', on);
      try {
        if (on) lenisInstance?.stop?.();
        else lenisInstance?.start?.();
      } catch { /* lenis optional */ }
    };

    const focusables = () =>
      Array.from(
        root.querySelectorAll<HTMLElement>(
          'button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])',
        ),
      ).filter((el) => !el.hasAttribute('disabled') && el.offsetParent !== null);

    const onKey = (e: KeyboardEvent) => {
      if (!isMobileMenuOpen) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        setIsMobileMenuOpen(false);
        return;
      }
      if (e.key !== 'Tab') return;
      const list = focusables();
      if (list.length === 0) return;
      const first = list[0];
      const last = list[list.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };

    if (!isMobileMenuOpen) {
      lockScroll(false);
      window.removeEventListener('keydown', onKey);
      // reverse close if we had an open timeline
      loadGsap().then(({ gsap }) => {
        if (cancelled) return;
        if (curtainTl.current) {
          try { curtainTl.current.kill(); } catch { /* */ }
          curtainTl.current = null;
        }
        if (reduced) {
          gsap.set(layers, { clipPath: 'inset(0 0 100% 0)' });
          gsap.set(reveals, { yPercent: 118 });
          gsap.set(chrome, { opacity: 0, y: 8 });
          setCurtainVisible(false);
          if (lastFocusRef.current) lastFocusRef.current.focus?.();
          return;
        }
        const tl = gsap.timeline({
          defaults: { ease: 'power3.in' },
          onComplete: () => {
            setCurtainVisible(false);
            if (lastFocusRef.current) lastFocusRef.current.focus?.();
          },
        });
        tl.to(reveals.slice().reverse(), { yPercent: 118, duration: 0.28, stagger: 0.028 }, 0)
          .to(chrome, { opacity: 0, y: 8, duration: 0.2 }, 0)
          .to(layers[2] || layers[0], { clipPath: 'inset(0 0 100% 0)', duration: 0.42, ease: 'power3.in' }, 0.12)
          .to(layers[1] || layers[0], { clipPath: 'inset(0 0 100% 0)', duration: 0.48, ease: 'power3.in' }, 0.18)
          .to(layers[0], { clipPath: 'inset(0 0 100% 0)', duration: 0.52, ease: 'expo.in' }, 0.26);
        curtainTl.current = tl as unknown as typeof curtainTl.current;
      });
      return () => {
        cancelled = true;
        window.removeEventListener('keydown', onKey);
      };
    }

    // OPEN
    setCurtainVisible(true);
    lastFocusRef.current = (document.activeElement as HTMLElement) || null;
    lockScroll(true);
    window.addEventListener('keydown', onKey);

    loadGsap().then(({ gsap }) => {
      if (cancelled) return;
      if (curtainTl.current) {
        try { curtainTl.current.kill(); } catch { /* */ }
      }
      if (reduced) {
        gsap.set(layers, { clipPath: 'inset(0 0 0% 0)' });
        gsap.set(reveals, { yPercent: 0 });
        gsap.set(chrome, { opacity: 1, y: 0 });
        window.setTimeout(() => curtainCloseRef.current?.focus(), 30);
        return;
      }
      gsap.set(layers, { clipPath: 'inset(0 0 100% 0)' });
      gsap.set(reveals, { yPercent: 118 });
      gsap.set(chrome, { opacity: 0, y: 10 });
      const tl = gsap.timeline({
        defaults: { ease: 'power3.out' },
        onComplete: () => curtainCloseRef.current?.focus(),
      });
      // deepest accent last on screen → layer a first, then b, then c (coral-tinted)
      tl.to(layers[0], { clipPath: 'inset(0 0 0% 0)', duration: 0.55, ease: 'expo.out' }, 0)
        .to(layers[1], { clipPath: 'inset(0 0 0% 0)', duration: 0.5, ease: 'power3.out' }, 0.07)
        .to(layers[2], { clipPath: 'inset(0 0 0% 0)', duration: 0.46, ease: 'power3.out' }, 0.14)
        .to(reveals, { yPercent: 0, duration: 0.55, stagger: 0.055, ease: 'power3.out' }, 0.18)
        .to(chrome, { opacity: 1, y: 0, duration: 0.35, stagger: 0.04 }, 0.28);
      curtainTl.current = tl as unknown as typeof curtainTl.current;
    });

    return () => {
      cancelled = true;
      window.removeEventListener('keydown', onKey);
      // keep scroll locked until close timeline finishes
    };
  }, [isMobileMenuOpen]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenGroup(null);
        setIsMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const clearTimers = () => {
    if (openTimer.current) { window.clearTimeout(openTimer.current); openTimer.current = null; }
    if (closeTimer.current) { window.clearTimeout(closeTimer.current); closeTimer.current = null; }
  };

  const openSoon = useCallback((id: string) => {
    clearTimers();
    openTimer.current = window.setTimeout(() => setOpenGroup(id), HOVER_OPEN_MS) as unknown as number;
  }, []);

  const closeSoon = useCallback(() => {
    clearTimers();
    closeTimer.current = window.setTimeout(() => setOpenGroup(null), HOVER_CLOSE_MS) as unknown as number;
  }, []);

  /** Position mega panel exactly under the hovered trigger — sync measure, no FLIP drift. */
  useLayoutEffect(() => {
    const shell = shellRef.current;
    const panel = panelRef.current;
    const bar = barRef.current;
    if (!shell || !panel || !bar) return;

    if (!openGroup) {
      shell.style.visibility = 'hidden';
      shell.style.pointerEvents = 'none';
      shell.style.opacity = '0';
      shell.style.left = '0px';
      shell.style.transform = 'none';
      firstOpen.current = true;
      prevRect.current = null;
      loadGsap().then(({ gsap }) => {
        gsap.killTweensOf([shell, panel]);
        gsap.set(shell, { opacity: 0, y: 0, x: 0, clearProps: 'transform' });
      });
      return;
    }

    const trigger = triggerRefs.current[openGroup];
    const content = panel.querySelector('.ah-mega-group[data-group="' + openGroup + '"]') as HTMLElement | null;
    if (!trigger || !content) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const groups = Array.from(panel.querySelectorAll('.ah-mega-group')) as HTMLElement[];
    groups.forEach((g) => {
      g.style.display = g.getAttribute('data-group') === openGroup ? 'flex' : 'none';
    });

    // Sync geometry while hidden — never wait on GSAP for left/width
    shell.style.visibility = 'hidden';
    shell.style.pointerEvents = 'none';
    shell.style.opacity = '0';
    shell.style.transform = 'none';
    panel.style.transform = 'none';
    panel.style.width = 'max-content';
    panel.style.height = 'auto';

    const naturalW = Math.ceil(Math.max(260, content.scrollWidth + 36));
    const naturalH = Math.ceil(Math.max(132, content.scrollHeight + 28));
    panel.style.width = naturalW + 'px';
    panel.style.height = naturalH + 'px';

    const barRect = bar.getBoundingClientRect();
    const tRect = trigger.getBoundingClientRect();
    // Center panel under trigger, clamp inside bar
    let x = tRect.left - barRect.left + (tRect.width - naturalW) / 2;
    const edge = 8;
    x = Math.max(edge, Math.min(x, barRect.width - naturalW - edge));
    x = Math.round(x);

    shell.style.left = x + 'px';
    shell.style.top = 'calc(100% + 8px)';
    shell.style.right = 'auto';
    shell.style.visibility = 'visible';
    shell.style.pointerEvents = 'auto';

    loadGsap().then(({ gsap }) => {
      gsap.killTweensOf([shell, panel]);
      gsap.set(panel, { x: 0, y: 0, scaleX: 1, scaleY: 1, clearProps: 'transform' });
      gsap.set(shell, { x: 0, clearProps: 'x' });
      if (reduced) {
        gsap.set(shell, { opacity: 1, y: 0 });
      } else {
        gsap.fromTo(
          shell,
          { opacity: 0, y: -4 },
          { opacity: 1, y: 0, duration: 0.22, ease: 'power2.out', overwrite: true },
        );
      }
      firstOpen.current = false;
      prevRect.current = { x, w: naturalW, h: naturalH };
    });
  }, [openGroup]);


  const go = (href: string, page?: Page) => {
    sound.playPageSwitch();
    setIsMobileMenuOpen(false);
    setOpenGroup(null);
    if (href.includes('/#')) {
      const hash = href.split('#')[1];
      if ((pathname || '/') === '/' || pathname === '') {
        softNavigate('/#' + hash, (h) => {
          router.push(h);
          window.setTimeout(() => {
            document.getElementById(hash)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }, 80);
        });
      } else {
        softNavigate(href, (h) => router.push(h));
      }
      return;
    }
    if (setCurrentPage && page) {
      setCurrentPage(page);
      return;
    }
    softNavigate(href, (h) => router.push(h));
  };

  const groupActive = (g: Group) =>
    g.links.some((l) => {
      if (l.href.includes('/#')) return pathname === '/';
      const base = l.href.split('?')[0];
      return pathname === base || (base !== '/' && (pathname || '').startsWith(base + '/'));
    });

  const glassOn = scrolled || !!openGroup || isMobileMenuOpen;
  // The header uses backdrop-filter, which traps position:fixed children inside it.
  // Portal the mobile curtain to the site root so it covers the full screen.
  const [portalNode, setPortalNode] = useState<HTMLElement | null>(null);
  useEffect(() => { setPortalNode((document.querySelector('.ah-site') as HTMLElement) || document.body); }, []);


  return (
    <header
      className={`ah-nav ${scrolled ? 'is-scrolled' : ''} ${openGroup ? 'is-mega' : ''} ${isMobileMenuOpen ? 'is-open' : ''} ${glassOn ? 'is-glass' : ''}`}
      onMouseLeave={closeSoon}
    >
      {portalNode ? createPortal(
      <div
        ref={curtainRef}
        className={`ah-curtain${curtainVisible ? ' is-live' : ''}${isMobileMenuOpen ? ' is-open' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-label="Site menu"
        id="ah-curtain-menu"
        inert={!isMobileMenuOpen ? true : undefined}
        aria-hidden={!isMobileMenuOpen}
      >
        <div className="ah-curtain-layer ah-curtain-layer--a" aria-hidden="true" />
        <div className="ah-curtain-layer ah-curtain-layer--b" aria-hidden="true" />
        <div className="ah-curtain-layer ah-curtain-layer--c" aria-hidden="true" />
        <div className="ah-curtain-panel">
          <div className="ah-curtain-chrome">
            <span className="ah-curtain-brand">anorix</span>
            <button
              ref={curtainCloseRef}
              type="button"
              className="ah-curtain-close"
              aria-label="Close menu"
              onClick={() => setIsMobileMenuOpen(false)}
            >
              ×
            </button>
          </div>
          <ul className="ah-curtain-list">
            <li>
              <button type="button" className="ah-curtain-item" onClick={() => go('/', 'home')}>
                <span className="ah-curtain-label">
                  <span className="ah-curtain-reveal">
                    <span className="ah-curtain-idx">00</span>
                    <span className="ah-curtain-name">Home</span>
                  </span>
                </span>
              </button>
            </li>
            {GROUPS.map((g, i) => (
              <li
                key={g.id}
                className={`ah-curtain-group${mobileGroup === g.id ? ' is-open' : ''}`}
              >
                <button
                  type="button"
                  className="ah-curtain-group-btn"
                  aria-expanded={mobileGroup === g.id}
                  onClick={() => setMobileGroup((cur) => (cur === g.id ? null : g.id))}
                >
                  <span className="ah-curtain-label">
                    <span className="ah-curtain-reveal">
                      <span className="ah-curtain-idx">{pad(i + 1)}</span>
                      <span className="ah-curtain-name">{g.label}</span>
                      <span className="ah-curtain-plus" aria-hidden="true">{mobileGroup === g.id ? '–' : '+'}</span>
                    </span>
                  </span>
                </button>
                <ul className="ah-curtain-sub">
                  {g.links.map((l) => (
                    <li key={l.id}>
                      <button type="button" onClick={() => go(l.href)}>{l.label}</button>
                    </li>
                  ))}
                </ul>
              </li>
            ))}
            <li>
              <button type="button" className="ah-curtain-item" onClick={() => go('/contact', 'contact')}>
                <span className="ah-curtain-label">
                  <span className="ah-curtain-reveal">
                    <span className="ah-curtain-idx">03</span>
                    <span className="ah-curtain-name"><RollLabel text="Start a project" /></span>
                  </span>
                </span>
              </button>
            </li>
          </ul>
          <div className="ah-curtain-foot">
            <span>Anorix</span>
            <span>2026</span>
          </div>
        </div>
      </div>
      , portalNode) : null}

      <div className="ah-nav-bar" ref={barRef}>
        <button type="button" onClick={() => go('/', 'home')} className="ah-logo" aria-label="Anorix home">
          <Wordmark title="Anorix" />
        </button>

        <nav
          className="ah-mega"
          aria-label="Primary"
          ref={navRef}
          onMouseEnter={() => { if (closeTimer.current) window.clearTimeout(closeTimer.current); }}
        >
          <button
            type="button"
            className={`ah-mega-trigger ah-mega-home${pathname === '/' ? ' is-active' : ''}`}
            onClick={() => go('/', 'home')}
            onMouseEnter={closeSoon}
          >
            <span className="ah-sr-only">Home</span>
            <RollLabel text="HOME" />
          </button>

          {GROUPS.map((g) => (
            <div
              key={g.id}
              className={`ah-mega-slot${openGroup === g.id ? ' is-open' : ''}`}
              onMouseEnter={() => openSoon(g.id)}
                onPointerEnter={() => openSoon(g.id)}
            >
              <button
                type="button"
                ref={(el) => { triggerRefs.current[g.id] = el; }}
                className={`ah-mega-trigger${groupActive(g) ? ' is-active' : ''}`}
                aria-expanded={openGroup === g.id}
                aria-haspopup="true"
                aria-controls="ah-mega-panel"
                onClick={() => setOpenGroup((cur) => (cur === g.id ? null : g.id))}
                onFocus={() => openSoon(g.id)}
              >
                <span className="ah-sr-only">{g.label}</span>
                <RollLabel text={g.label.toUpperCase()} />
              </button>
            </div>
          ))}
        </nav>


        {/* One shared morphing panel — child of bar so x/w map to bar coords */}
        <div
          ref={shellRef}
          className={`ah-mega-shell${openGroup ? ' is-open' : ''}`}
          onMouseEnter={() => { if (closeTimer.current) window.clearTimeout(closeTimer.current); }}
          onMouseLeave={closeSoon}
        >
          <div
            ref={panelRef}
            id="ah-mega-panel"
            className="ah-mega-panel"
            role="menu"
            aria-hidden={!openGroup}
          >
            {GROUPS.map((g) => (
              <div
                key={g.id}
                data-group={g.id}
                className={`ah-mega-group${openGroup === g.id ? ' is-on' : ''}`}
                hidden={openGroup !== g.id}
              >
                <p className="ah-mega-head">{g.label}</p>
                {g.links.map((l, i) => (
                  <button
                    key={l.id}
                    type="button"
                    className="ah-mega-link"
                    role="menuitem"
                    onClick={() => go(l.href)}
                  >
                    <small>{pad(i + 1)}</small>
                    <b>{l.label}</b>
                    <span>{l.blurb}</span>
                  </button>
                ))}
              </div>
            ))}
          </div>
        </div>

        <div className="ah-nav-right">
          <ThemeToggle />
          <button type="button" onClick={() => go('/contact', 'contact')} className="ah-nav-cta ah-nav-cta-start" id="nav-contact-cta-btn"><RollLabel text="Start a project" /></button>
          <button
            type="button"
            onClick={() => {
              try { sound.playClick(); } catch { /* ignore */ }
              setIsMobileMenuOpen((prev) => !prev);
            }}
            id="mobile-nav-dropdown-toggle"
            aria-label="Toggle Page Menu"
            aria-expanded={isMobileMenuOpen}
            aria-controls="ah-curtain-menu"
            className="ah-burger"
          >
            <span />
            <span />
          </button>
        </div>
      </div>
    </header>
  );
};

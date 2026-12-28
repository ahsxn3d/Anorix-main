'use client';
import type { PublicConfig } from '@/lib/cms-types';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { Wordmark } from './site/Logo';
import { usePathname, useRouter } from 'next/navigation';
import { softNavigate } from './site/navigate';
import { scrollHooks } from './SmoothScroll';
import { RollLabel } from './site/RollLabel';
import { MailLink } from './site/MailLink';
import { useCursorTiltPreview, type TiltPreviewData } from './site/CursorTiltPreview';
import { Page } from '../types';
import './site/footer-belt.css';
import './site/footer-dusk.css';

interface FooterProps {
  setCurrentPage: (page: Page) => void;
}

const PAGES = [
  { href: '/', label: 'Home' },
  { href: '/work', label: 'Work' },
  { href: '/pricing', label: 'Pricing' },
  { href: '/about', label: 'About' },
  { href: '/contact', label: 'Contact' },
];

const LEGAL = [
  { href: '/privacy', label: 'Privacy' },
  { href: '/terms', label: 'Terms' },
  { href: '/refunds', label: 'Refunds' },
  { href: '/faq', label: 'FAQ' },
];

const SOCIAL_PREVIEW: Record<string, TiltPreviewData> = {
  X: { handle: '@Ahsanwebdesign', badge: 'X / Twitter', title: 'Ahsan on X', subtitle: 'Build logs, UI motion studies & design drops.', accent: '#ff6b4c', glow: 'rgba(255,107,76,0.34)' },
  Dribbble: { handle: 'dribbble.com/ahsxn_dev', badge: 'Shots', title: 'Dribbble Portfolio', subtitle: 'Interactive concepts, glass UI & 3D studies.', accent: '#ea4c89', glow: 'rgba(234,76,137,0.32)' },
  Fiverr: { handle: 'fiverr.com/ahsxn_dev', badge: 'Packages', title: 'Fiverr Studio', subtitle: 'Fixed-scope website & front-end gigs.', accent: '#44c5ab', glow: 'rgba(68,197,171,0.32)' },
  WhatsApp: { handle: 'Direct chat', badge: 'Fast reply', title: 'Message on WhatsApp', subtitle: 'Quick scope check directly with Ahsan.', accent: '#44c5ab', glow: 'rgba(68,197,171,0.30)' },
};

export const Footer: React.FC<FooterProps & { site?: PublicConfig }> = ({ setCurrentPage, site }) => {
  const router = useRouter();
  const [hasMounted, setHasMounted] = useState(false);
  const [time, setTime] = useState<Date | null>(null);
  const mark = useRef<HTMLSpanElement>(null);
  const path = usePathname();
  const { bind: bindPreview, portal: previewPortal } = useCursorTiltPreview();

  useEffect(() => {
    const el = mark.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      el.classList.add('is-in');
      return;
    }
    el.classList.add('is-reset');
    el.classList.remove('is-in');
    let raf = 0;
    let playing = false;
    const play = () => {
      if (el.classList.contains('is-in') || playing) return;
      playing = true;
      el.classList.remove('is-reset');
      raf = requestAnimationFrame(() => {
        raf = requestAnimationFrame(() => {
          el.classList.add('is-in');
          playing = false;
        });
      });
    };
    const reset = () => {
      if (!el.classList.contains('is-in') && el.classList.contains('is-reset') && !playing) return;
      cancelAnimationFrame(raf);
      playing = false;
      el.classList.add('is-reset');
      el.classList.remove('is-in');
    };
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.intersectionRatio >= 0.25) play();
        else if (!e.isIntersecting) reset();
      },
      { threshold: [0, 0.25] }
    );
    io.observe(el);
    const onScroll = () => {
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight || 0;
      if (r.top < vh * 0.85 && r.bottom > Math.min(80, vh * 0.08)) play();
      else if (r.bottom < 0 || r.top > vh) reset();
    };
    scrollHooks.add(onScroll);
    raf = requestAnimationFrame(onScroll);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      scrollHooks.delete(onScroll);
    };
  }, [path]);

  useEffect(() => {
    setHasMounted(true);
    setTime(new Date());
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const formattedTime = hasMounted && time ? time.toLocaleTimeString('en-US', { hour12: false, timeZone: 'Asia/Karachi' }) : '';
  const formattedDate = hasMounted && time
    ? time.toLocaleDateString('en-US', {
        timeZone: 'Asia/Karachi',
        weekday: 'short',
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      })
    : '2026';

  const go = (href: string) => {
    const page = href === '/' ? 'home' : href.replace(/^\//, '').split('/')[0];
    if (page === 'home' || page === 'work' || page === 'deployments' || page === 'about' || page === 'faq' || page === 'contact' || page === 'pricing') {
      setCurrentPage(page as Page);
    }
    softNavigate(href, (h) => router.push(h));
  };

  const NavBtn = ({ href, label }: { href: string; label: string }) => (
    <li>
      <Link href={href} aria-label={label} onClick={(e) => { e.preventDefault(); go(href); }}>
        <RollLabel text={label} />
      </Link>
    </li>
  );

  const previewFor = (label: string, url: string): TiltPreviewData =>
    SOCIAL_PREVIEW[label] || {
      handle: url.replace(/^https?:\/\//, '').slice(0, 28),
      badge: 'External',
      title: label,
      subtitle: 'Open link in a new tab',
      accent: '#ff6b4c',
      glow: 'rgba(255,107,76,0.3)',
    };

  return (
    <footer className="ah-footer">
      <div className="ah-footer-stars" aria-hidden="true" />
      <div className="ah-footer-engrave" aria-hidden="true" />
      <div className="ah-footer-film" aria-hidden="true" />
      <div className="ah-glow ah-glow-low ah-glow-warm" aria-hidden="true" />
      <div className="ah-footer-grid">
        <div className="ah-footer-lede">
          <p className="ah-label" style={{ marginBottom: 20 }}>Anorix</p>
          <p className="ah-footer-quote">
            Custom websites for founders, <em>designed and coded</em> by one developer.
          </p>
          <p className="ah-label" style={{ marginTop: 28, color: 'var(--ah-faint)' }}>
            © 2026 Anorix. All rights reserved.
          </p>
        </div>

        <div className="ah-footer-col">
          <p className="ah-label" style={{ marginBottom: 18 }}>Pages</p>
          <ul>
            {PAGES.map((l) => <NavBtn key={l.href} {...l} />)}
          </ul>
        </div>

        <div className="ah-footer-col">
          <p className="ah-label" style={{ marginBottom: 18 }}>Legal</p>
          <ul>
            {LEGAL.map((l) => <NavBtn key={l.href} {...l} />)}
          </ul>
        </div>

        <div className="ah-footer-col">
          <p className="ah-label" style={{ marginBottom: 18 }}>Channels</p>
          <ul>
            <li>
              <MailLink aria-label="Email">
                <RollLabel text="Email" />
              </MailLink>
            </li>
            {site?.whatsApp ? (
              <li>
                <a href={site.whatsApp} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp" {...bindPreview(previewFor('WhatsApp', site.whatsApp))}><RollLabel text="WhatsApp" /></a>
              </li>
            ) : null}
            {(site?.socialLinks?.length
              ? site.socialLinks
              : [
                  { label: 'Fiverr', url: 'https://www.fiverr.com/ahsxn_dev' },
                  { label: 'Dribbble', url: 'https://dribbble.com/ahsxn_dev' },
                  { label: 'X', url: 'https://x.com/Ahsanwebdesign' },
                ]
            ).filter((l) => !/^(email|whatsapp)$/i.test(l.label)).map((l) => (
              <li key={l.label}>
                <a href={l.url} target="_blank" rel="noopener noreferrer" aria-label={l.label} {...bindPreview(previewFor(l.label, l.url))}><RollLabel text={l.label} /></a>
              </li>
            ))}
            {(site?.otherSites || []).filter((l) => !/^\s*ustad(\s*ji)?\s*$/i.test(l.label)).map((l) => (
              <li key={l.label}>
                <a href={l.url} target="_blank" rel="noopener noreferrer" aria-label={l.label} {...bindPreview(previewFor(l.label, l.url))}><RollLabel text={l.label} /></a>
              </li>
            ))}
            {site?.portfolioUrl ? (
              <li>
                <a href={site.portfolioUrl} target="_blank" rel="noopener noreferrer" aria-label="ahsan.dev" {...bindPreview(previewFor('ahsan.dev', site.portfolioUrl))}><RollLabel text="ahsan.dev" /></a>
              </li>
            ) : null}
          </ul>
        </div>

        <div className="ah-footer-col is-time">
          <p className="ah-label" style={{ marginBottom: 18 }}>Local time</p>
          <p suppressHydrationWarning className="ah-footer-time" aria-hidden={!formattedTime}>
            {formattedTime ? formattedTime : <span className="ah-footer-time-hold" aria-hidden="true">&nbsp;</span>}
          </p>
          <p suppressHydrationWarning className="ah-dim" style={{ marginTop: 10, fontSize: 14 }}>
            {formattedDate}
          </p>
        </div>
      </div>

      <div className="ax-footer-stage"><span ref={mark} className="ah-footer-mark" aria-hidden="true">
          <Wordmark />
        </span>
      </div>

      <div className="ah-footer-base ah-label">
        <span>Designed and built by Ahsan</span>
        <span>Remote worldwide</span>
      </div>
      <div className="ax-trust-row" style={{ maxWidth: 1240, margin: '24px auto 0', padding: '18px clamp(16px,3vw,40px) 8px', borderTop: '1px solid rgba(255,253,226,.08)', display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: '10px 24px', fontSize: 12.5, color: 'rgba(255,253,226,.58)' }}><span>Fixed quote before you pay</span><span>You own the code &amp; accounts</span><span>Direct line to the developer</span><span>International cards · Payoneer · Wise · Pakistan local options</span></div>
      {previewPortal}
    </footer>
  );
};



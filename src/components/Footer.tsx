'use client';
import type { PublicConfig } from '@/lib/cms-types';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { softNavigate } from './site/navigate';
import { RollLabel } from './site/RollLabel';
import { MailLink, mailParts } from './site/MailLink';
import { Page } from '../types';
import { STUDIO_DEMOS } from '@/data/studio-demos';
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

function CopyEmailPill({ email }: { email?: string | null }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    const { user, domain } = mailParts(email);
    const address = `${user}@${domain}`;
    try {
      await navigator.clipboard.writeText(address);
    } catch {
      const field = document.createElement('textarea');
      field.value = address;
      field.setAttribute('readonly', '');
      field.style.position = 'fixed';
      field.style.left = '-9999px';
      document.body.appendChild(field);
      field.select();
      document.execCommand('copy');
      field.remove();
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };

  return (
    <button type="button" className="ax-copy-mail" onClick={copy} aria-live="polite">
      <span className="ax-copy-mail-fill" aria-hidden="true" />
      <span className="ax-copy-mail-label">{copied ? 'Copied' : 'Copy email'}</span>
    </button>
  );
}

export const Footer: React.FC<FooterProps & { site?: PublicConfig }> = ({ setCurrentPage, site }) => {
  const router = useRouter();
  const [hasMounted, setHasMounted] = useState(false);
  const [time, setTime] = useState<Date | null>(null);
  const path = usePathname();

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
      <Link href={href} aria-label={label} aria-current={path === href ? 'page' : undefined} onClick={(e) => { e.preventDefault(); go(href); }}>
        <RollLabel text={label} />
      </Link>
    </li>
  );

  const socials = (site?.socialLinks?.length
    ? site.socialLinks
    : [
        { label: 'Fiverr', url: 'https://www.fiverr.com/ahsxn_dev' },
        { label: 'Dribbble', url: 'https://dribbble.com/ahsxn_dev' },
        { label: 'X', url: 'https://x.com/Ahsanwebdesign' },
      ]
  ).filter((l) => !/^(email|whatsapp)$/i.test(l.label));

  return (
    <footer className="ah-footer">
      <div className="ah-footer-stars" aria-hidden="true" />
      <svg className="ah-footer-film" aria-hidden="true">
        <filter id="ax-footer-grain">
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#ax-footer-grain)" />
      </svg>
      <div className="ah-footer-horizon" aria-hidden="true" />

      <div className="ah-footer-grid">
        <div className="ah-footer-lede">
          <p className="ah-label">Anorix</p>
          <p className="ah-footer-quote">
            Custom websites for founders, <em>designed and coded</em> by one developer.
          </p>
        </div>

        <div className="ah-footer-col">
          <p className="ah-label">Navigation</p>
          <ul>
            {PAGES.map((l) => <NavBtn key={l.href} {...l} />)}
          </ul>
          <ul className="ah-footer-legal">
            {LEGAL.map((l) => <NavBtn key={l.href} {...l} />)}
          </ul>
        </div>

        <div className="ah-footer-col">
          <p className="ah-label">Live demos</p>
          <ul>
            {STUDIO_DEMOS.map((demo) => (
              <li key={demo.slug}>
                <Link href={demo.href} aria-label={demo.title} onClick={(e) => { e.preventDefault(); go(demo.href); }}>
                  <RollLabel text={demo.title} />
                </Link>
              </li>
            ))}
            <li>
              <Link href="/work" aria-label="All work" onClick={(e) => { e.preventDefault(); go('/work'); }}>
                <RollLabel text="All work" />
              </Link>
            </li>
          </ul>
        </div>

        <div className="ah-footer-col">
          <p className="ah-label">Direct contact</p>
          <CopyEmailPill email={site?.contactEmail} />
          <ul>
            <li>
              <MailLink aria-label="Email" showAddress />
            </li>
            {site?.whatsApp ? (
              <li>
                <a href={site.whatsApp} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp">
                  <RollLabel text="WhatsApp" />
                </a>
              </li>
            ) : null}
            {socials.map((l) => (
              <li key={l.label}>
                <a href={l.url} target="_blank" rel="noopener noreferrer" aria-label={l.label}>
                  <RollLabel text={l.label} />
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="ah-footer-col is-time">
          <p className="ah-label">Studio clock</p>
          <p suppressHydrationWarning className="ah-footer-time" aria-hidden={!formattedTime}>
            {formattedTime ? formattedTime : <span className="ah-footer-time-hold" aria-hidden="true">&nbsp;</span>}
          </p>
          <p className="ah-footer-zone">Asia/Karachi</p>
          <p suppressHydrationWarning className="ah-dim">
            {formattedDate}
          </p>
        </div>
      </div>

      <p className="ah-footer-word" aria-hidden="true">ANORIX</p>

      <div className="ah-footer-base ah-label">
        <span>Designed and built by Ahsan</span>
        <span>© 2026 Anorix</span>
        <span>Remote worldwide</span>
      </div>
    </footer>
  );
};

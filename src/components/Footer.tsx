'use client';
import type { PublicConfig } from '@/lib/cms-types';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { softNavigate } from './site/navigate';
import { RollLabel } from './site/RollLabel';
import { MailLink, mailParts } from './site/MailLink';
import { Page } from '../types';
import { STUDIO_DEMOS } from '@/data/studio-demos';
import { FooterPreview } from './site/FooterPreview';
import './site/footer-dusk.css';
import './site/footer-scene.css';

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
  const footRef = useRef<HTMLElement>(null);
  const [hasMounted, setHasMounted] = useState(false);
  const [time, setTime] = useState<Date | null>(null);
  const path = usePathname();

  useEffect(() => {
    setHasMounted(true);
    setTime(new Date());
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const foot = footRef.current;
    if (!foot) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const letters = Array.from(foot.querySelectorAll<HTMLElement>('.ax-foot-letter'));
    const paint = () => {
      const rect = foot.getBoundingClientRect();
      const vh = window.innerHeight;
      const p = Math.min(1, Math.max(0, (vh - rect.top) / (vh + rect.height * 0.35)));
      foot.style.setProperty('--foot-p', reduce ? '1' : p.toFixed(4));
      letters.forEach((letter, i) => {
        const local = reduce ? 1 : Math.min(1, Math.max(0, (p - 0.18 - i * 0.04) / 0.28));
        letter.style.transform = `translate3d(0, ${((1 - local) * 46).toFixed(1)}px, 0)`;
        letter.style.opacity = local.toFixed(3);
      });
    };
    paint();
    window.addEventListener('scroll', paint, { passive: true });
    window.addEventListener('resize', paint);
    return () => {
      window.removeEventListener('scroll', paint);
      window.removeEventListener('resize', paint);
    };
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

  const NavBtn = ({ href, label, preview }: { href: string; label: string; preview: string }) => (
    <li>
      <Link href={href} aria-label={label} aria-current={path === href ? 'page' : undefined} data-preview={preview} onClick={(e) => { e.preventDefault(); go(href); }}>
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
    <footer ref={footRef} className="ah-footer ax-foot">
      <div className="ax-foot-scene" aria-hidden="true">
        <div className="ax-foot-layer ax-foot-sky" />
        <div className="ax-foot-layer ax-foot-peaks" />
        <p className="ax-foot-word">
          {'ANORIX'.split('').map((ch) => <span key={ch} className="ax-foot-letter">{ch}</span>)}
        </p>
        <div className="ax-foot-layer ax-foot-trees" />
        <div className="ax-foot-mist" />
        <div className="ax-foot-stars" />
        <div className="ax-foot-fade" />
        <div className="ax-foot-shade" />
      </div>

      <div className="ax-foot-copy">
        <p>Have something in mind?</p>
        <p><em>Let&apos;s build it.</em></p>
      </div>

      <div className="ax-foot-groups">
        <div>
          <p className="ax-foot-label">Pages</p>
          <ul>
            {PAGES.map((l) => <NavBtn key={l.href} {...l} preview={l.href === '/' ? 'home' : l.href.slice(1)} />)}
            {LEGAL.map((l) => <NavBtn key={l.href} {...l} preview={l.href.slice(1)} />)}
          </ul>
        </div>
        <div>
          <p className="ax-foot-label">Live demos</p>
          <ul>
            {STUDIO_DEMOS.map((demo) => (
              <li key={demo.slug}>
                <Link href={demo.href} aria-label={demo.title} data-preview={demo.slug} onClick={(e) => { e.preventDefault(); go(demo.href); }}>
                  <RollLabel text={demo.title} />
                </Link>
              </li>
            ))}
            <li>
              <Link href="/work" aria-label="All work" data-preview="work" onClick={(e) => { e.preventDefault(); go('/work'); }}>
                <RollLabel text="All work" />
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <p className="ax-foot-label">Contact</p>
          <CopyEmailPill email={site?.contactEmail} />
          <ul>
            <li><MailLink aria-label="Email" showAddress /></li>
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
          <p suppressHydrationWarning className="ax-foot-clock" aria-hidden={!formattedTime}>
            {formattedTime || '—'} <span>Asia/Karachi</span>
          </p>
          <p suppressHydrationWarning className="ax-foot-date">{formattedDate}</p>
        </div>
      </div>

      <div className="ax-foot-base">
        <span>Designed and built by Ahsan</span>
        <span>© 2026 Anorix</span>
        <span>Remote worldwide</span>
      </div>
      <FooterPreview />
    </footer>
  );
};

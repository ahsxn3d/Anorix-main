'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { DeploymentProduct } from '@/types';
import { lenisInstance } from '@/components/SmoothScroll';
import { JackField } from './JackField';
import './lusion.css';

type Card = { href: string; title: string; tags: string; image?: string };

const FALLBACK: Card[] = [
  {
    href: '/contact?interest=cosmos',
    title: 'Cosmos',
    tags: 'WEB • DESIGN • DEVELOPMENT • 3D',
    image: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=1400&q=80',
  },
  {
    href: '/contact?interest=ai-lab',
    title: 'AI Lab',
    tags: 'CONCEPT • WEB • MOTION • 3D',
    image: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1400&q=80',
  },
  {
    href: '/contact?interest=norex',
    title: 'Norex',
    tags: 'WEB • DESIGN • DEVELOPMENT',
    image: 'https://images.unsplash.com/photo-1639762681485-074b7f938ba0?auto=format&fit=crop&w=1400&q=80',
  },
  {
    href: '/contact?interest=jarvis',
    title: 'Jarvis',
    tags: 'WEB • PRODUCT • MOTION',
    image: 'https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?auto=format&fit=crop&w=1400&q=80',
  },
  {
    href: '/deployments',
    title: 'Ghost Grid',
    tags: 'DESIGN • SYSTEM • FRONT END',
    image: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1400&q=80',
  },
  {
    href: '/deployments',
    title: 'Spatial Canvas',
    tags: '3D • WEB • INTERACTION',
    image: 'https://images.unsplash.com/photo-1622979135225-d2ba269cf1bd?auto=format&fit=crop&w=1400&q=80',
  },
];

function toCards(products: DeploymentProduct[]): Card[] {
  const published = products.filter((product) => product.title).slice(0, 8);
  if (!published.length) return FALLBACK;
  return published.map((product) => ({
    href: `/project/${product.slug || product.id}`,
    title: product.title,
    tags: (product.techStack?.length ? product.techStack : [String(product.category)])
      .slice(0, 5)
      .join(' • ')
      .toUpperCase(),
    image: product.coverImageUrl || product.thumbnailUrl || product.thumbnail,
  }));
}

function StackTitle({ text }: { text: string }) {
  return (
    <span className="lu-stack" aria-hidden="true">
      {text.split(' ').map((word, wordIndex) => (
        <span className="lu-word" key={`${word}-${wordIndex}`}>
          {Array.from(word).map((ch, index) => (
            <span className="lu-ch" key={`${ch}-${index}`}>
              <i>{ch}</i>
              <i>{ch}</i>
              <i>{ch}</i>
            </span>
          ))}
        </span>
      ))}
    </span>
  );
}

const MENU = [
  { href: '/#top', label: 'Home' },
  { href: '/about', label: 'About' },
  { href: '/deployments', label: 'Projects' },
  { href: '/pricing', label: 'Pricing' },
  { href: '/contact', label: 'Contact' },
];

export function LusionHome({ products }: { products: DeploymentProduct[] }) {
  const router = useRouter();
  const cards = useMemo(() => toCards(products), [products]);
  const [progress, setProgress] = useState(0);
  const [booting, setBooting] = useState(true);
  const [menu, setMenu] = useState(false);
  const [paused, setPaused] = useState(false);
  const [note, setNote] = useState('');

  useEffect(() => {
    document.documentElement.classList.remove('ah-intro-lock', 'ah-intro-pending');
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) {
      setProgress(100);
      setBooting(false);
      return;
    }
    let value = 0;
    const id = window.setInterval(() => {
      value += 4 + Math.random() * 9;
      if (value >= 100) {
        value = 100;
        window.clearInterval(id);
        window.setTimeout(() => setBooting(false), 240);
      }
      setProgress(Math.min(100, Math.floor(value)));
    }, 42);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    document.body.classList.toggle('lu-lock', menu);
    try {
      if (menu) lenisInstance?.stop();
      else lenisInstance?.start();
    } catch {
      /* lenis is optional */
    }
    if (!menu) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenu(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [menu]);

  const sendNote = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const email = String(data.get('email') || '').trim();
    if (!email) return;
    setNote(email);
    router.push(`/contact?email=${encodeURIComponent(email)}`);
  };

  const leadImage = cards[0]?.image;

  return (
    <div className="lu" id="top">
      {booting && (
        <div className="lu-boot" role="status" aria-live="polite">
          <span className="lu-boot-bar" style={{ transform: `scaleX(${progress / 100})` }} />
          <span className="lu-boot-num">{String(progress).padStart(3, '0')}</span>
        </div>
      )}

      <header className="lu-top">
        <Link href="/" className="lu-brand">ANORIX</Link>
        <div className="lu-actions">
          <button
            type="button"
            className={`lu-dash ${paused ? 'is-on' : ''}`}
            aria-pressed={paused}
            aria-label={paused ? 'Play the hero motion' : 'Pause the hero motion'}
            onClick={() => setPaused((value) => !value)}
          >
            <i />
          </button>
          <Link href="/contact" className="lu-talk">
            Let&apos;s talk <span aria-hidden="true">▾</span>
          </Link>
          <button type="button" className="lu-menu-btn" aria-expanded={menu} onClick={() => setMenu(true)}>
            Menu <span aria-hidden="true">··</span>
          </button>
        </div>
      </header>

      <div className="lu-fold">
      <h1 className="lu-lead">
        <span>Sites, motion, and 3D worlds</span>
        <span>shaped so a product stays</span>
        <span>hard to look away from</span>
      </h1>

      <section className="lu-hero" aria-label="Opening">
        <div className="lu-stage">
          <JackField paused={paused || booting} />
        </div>
        <div className="lu-explore">
          <span aria-hidden="true">+</span>
          <span aria-hidden="true">+</span>
          <button
            type="button"
            onClick={() => {
              const target = document.getElementById('ideas');
              if (!target) return;
              try {
                if (lenisInstance) lenisInstance.scrollTo(target);
                else target.scrollIntoView({ behavior: 'smooth' });
              } catch {
                target.scrollIntoView({ behavior: 'smooth' });
              }
            }}
          >
            Scroll to explore
          </button>
          <span aria-hidden="true">+</span>
          <span aria-hidden="true">+</span>
        </div>
      </section>
      </div>

      <section className="lu-ideas" id="ideas">
        <svg className="lu-arc" viewBox="0 0 420 560" aria-hidden="true">
          <path d="M400 -20 C 30 90, 10 250, 120 540" />
        </svg>
        <h2>Sharp ideas, brought into the product.</h2>
        <div className="lu-ideas-row">
          <figure className="lu-shot-card">
            {leadImage ? (
              <Image src={leadImage} alt="" fill sizes="(max-width: 800px) 100vw, 46vw" />
            ) : null}
          </figure>
          <div className="lu-ideas-copy">
            <p>
              Anorix puts design, motion, and front-end engineering on the same desk.
              The result is a site that feels considered in the hand: fast to read,
              specific to the product, and built to ship.
            </p>
            <Link href="/about" className="lu-pill">
              <i className="lu-dot" aria-hidden="true" /> Our approach
            </Link>
          </div>
        </div>
      </section>

      <section className="lu-work" id="work">
        <div className="lu-work-head">
          <h2>Featured work</h2>
          <p>A short set of builds for teams who want the site to carry the same care as the product.</p>
        </div>
        <div className="lu-grid">
          {cards.map((card) => (
            <Link key={card.href + card.title} href={card.href} className="lu-card">
              <span className="lu-tags">{card.tags}</span>
              <span className="lu-sr">{card.title}</span>
              <span className="lu-frame">
                {card.image ? (
                  <Image src={card.image} alt="" fill sizes="(max-width: 800px) 100vw, 46vw" />
                ) : null}
              </span>
              <StackTitle text={card.title} />
            </Link>
          ))}
        </div>
        <div className="lu-more">
          <Link href="/deployments" className="lu-pill">
            <i className="lu-dot" aria-hidden="true" /> See all projects
          </Link>
        </div>
      </section>

      <section className="lu-wild" id="start">
        <p className="lu-kicker">Next</p>
        <h2>
          <span className="lu-sr">Ready when you are.</span>
          <StackTitle text="Ready when you are." />
        </h2>
        <p className="lu-wild-copy">A launch, a product story, or a rebuild. Bring the rough version.</p>
        <Link href="/contact" className="lu-pill lu-pill-dark">
          Let&apos;s work together
        </Link>
      </section>

      <footer className="lu-foot">
        <div>
          <p className="lu-kicker">Studio</p>
          <p>Remote</p>
          <p>UTC+5</p>
        </div>
        <div>
          <p className="lu-kicker">Channels</p>
          <a href="https://www.fiverr.com/ahsxn_dev" target="_blank" rel="noopener noreferrer">Fiverr</a>
          <a href="https://dribbble.com/ahsxn_dev" target="_blank" rel="noopener noreferrer">Dribbble</a>
        </div>
        <div>
          <p className="lu-kicker">Mail</p>
          <a href="mailto:ahsxn3d@gmail.com">ahsxn3d@gmail.com</a>
          <Link href="/quote">Open a quote</Link>
        </div>
        <form onSubmit={sendNote}>
          <p className="lu-kicker">Say hello</p>
          <label htmlFor="lu-email">Your email</label>
          <div className="lu-news">
            <input id="lu-email" name="email" type="email" required placeholder="Your email" autoComplete="email" />
            <button type="submit" aria-label="Continue to contact">→</button>
          </div>
          {note ? <p className="lu-sent">Taking you to contact.</p> : null}
        </form>
      </footer>

      {menu && (
        <div className="lu-menu" role="dialog" aria-modal="true" aria-label="Menu">
          <div className="lu-menu-bar">
            <Link href="/" className="lu-brand" onClick={() => setMenu(false)}>ANORIX</Link>
            <button type="button" className="lu-menu-btn" onClick={() => setMenu(false)}>Close</button>
          </div>
          <nav>
            {MENU.map((item) => (
              <Link key={item.href} href={item.href} onClick={() => setMenu(false)}>
                {item.label}
              </Link>
            ))}
          </nav>
          <form onSubmit={sendNote} className="lu-menu-form">
            <p>Leave an email and we&apos;ll open a conversation.</p>
            <div className="lu-news">
              <input name="email" type="email" required placeholder="Your email" aria-label="Your email" autoComplete="email" />
              <button type="submit" aria-label="Continue to contact">→</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

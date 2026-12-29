'use client';
import React from 'react';
import { useCursorTiltPreview, type TiltPreviewData } from './CursorTiltPreview';
import './hero-marquee.css';

interface MarqueeItem {
  label: string;
  serif?: boolean;
  icon: React.ReactNode;
  preview: TiltPreviewData;
}

const Ico = ({ d }: { d: string }) => (
  <svg className="ax-hmq-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
);

const ITEMS: MarqueeItem[] = [
  {
    label: 'Marketing Sites',
    serif: false,
    icon: <Ico d="M3 5h18v14H3zM3 9h18M8 5v4" />,
    preview: { handle: 'capability · web', badge: 'Editorial', title: 'Marketing & Launch Sites', subtitle: 'Fast, custom founder sites built to convert.', accent: '#ff6b4c', glow: 'rgba(255, 107, 76, 0.34)' },
  },
  {
    label: 'Interactive 3D',
    serif: true,
    icon: <Ico d="M12 2l9 5v10l-9 5-9-5V7l9-5zM12 22V12M21 7l-9 5-9-5" />,
    preview: { handle: 'capability · 3d', badge: '60fps WebGL', title: 'Interactive 3D & Shaders', subtitle: 'Three.js scenes synced to scroll & cursor.', accent: '#8cb4ff', glow: 'rgba(140, 180, 255, 0.34)' },
  },
  {
    label: 'Next.js',
    serif: false,
    icon: <Ico d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2zm-3 13V9l7 8.5M15 9v4" />,
    preview: { handle: 'stack · next.js', badge: 'App Router', title: 'Next.js Production Architecture', subtitle: 'SSR, edge caching, clean SEO & instant transitions.', accent: '#fffde2', glow: 'rgba(255, 253, 226, 0.24)' },
  },
  {
    label: 'SaaS Dashboards',
    serif: true,
    icon: <Ico d="M4 4h7v7H4zM13 4h7v4h-7zM13 10h7v10h-7zM4 13h7v7H4z" />,
    preview: { handle: 'capability · app', badge: 'Full-stack', title: 'SaaS & Client Portals', subtitle: 'Auth, live billing, milestones & clean UI.', accent: '#44c5ab', glow: 'rgba(68, 197, 171, 0.32)' },
  },
  {
    label: 'React & TypeScript',
    serif: false,
    icon: <Ico d="M12 12m-2 0a2 2 0 1 0 4 0a2 2 0 1 0 -4 0M4 12c0-2.5 3.6-4.5 8-4.5s8 2 8 4.5-3.6 4.5-8 4.5-8-2-8-4.5z" />,
    preview: { handle: 'stack · tsx', badge: 'Type-safe', title: 'Modular React + TypeScript', subtitle: 'Maintainable component systems you own 100%.', accent: '#61dafb', glow: 'rgba(97, 218, 251, 0.30)' },
  },
  {
    label: 'GSAP & Motion',
    serif: true,
    icon: <Ico d="M3 17c4-10 7-10 9 0s5 10 9-10" />,
    preview: { handle: 'capability · motion', badge: 'Physics', title: 'Purposeful UI Motion', subtitle: 'Scroll-triggered choreography that replays cleanly.', accent: '#ff8e75', glow: 'rgba(255, 142, 117, 0.34)' },
  },
  {
    label: 'Tailwind CSS',
    serif: false,
    icon: <Ico d="M6 10c1.5-3 4.5-3 6 0s4.5 3 6 0M6 15c1.5-3 4.5-3 6 0s4.5 3 6 0" />,
    preview: { handle: 'stack · styling', badge: 'Design system', title: 'Bespoke Design Tokens', subtitle: 'Fluid typography, glass layers & zero bloat.', accent: '#38bdf8', glow: 'rgba(56, 189, 248, 0.30)' },
  },
  {
    label: 'Brand Systems',
    serif: true,
    icon: <Ico d="M12 3l2.6 5.4L20.5 9l-4.3 4.1 1 5.9L12 16.2 6.8 19l1-5.9L3.5 9l5.9-.6L12 3z" />,
    preview: { handle: 'capability · brand', badge: 'System', title: 'Cohesive Digital Identity', subtitle: 'Typography, palette, components & motion rules.', accent: '#c084fc', glow: 'rgba(192, 132, 252, 0.30)' },
  },
  {
    label: 'Headless CMS',
    serif: false,
    icon: <Ico d="M4 6h16M4 12h16M4 18h10" />,
    preview: { handle: 'stack · cms', badge: 'Editable', title: 'Headless CMS & Publishing', subtitle: 'Update copy, case studies & pricing in seconds.', accent: '#44c5ab', glow: 'rgba(68, 197, 171, 0.30)' },
  },
];

export const HeroMarquee: React.FC = () => {
  const { bind, portal } = useCursorTiltPreview({ placement: 'above' });

  return (
    <div className="ax-hmq" aria-label="Services and technologies">
      <div className="ax-hmq-fade">
        <div className="ax-hmq-track">
          {[...ITEMS, ...ITEMS].map((item, idx) => {
            const dup = idx >= ITEMS.length;
            return (
            <React.Fragment key={`${item.label}-${idx}`}>
              <button
                type="button"
                className={`ax-hmq-item ${item.serif ? 'is-serif' : 'is-sans'}`}
                aria-hidden={dup || undefined}
                tabIndex={dup ? -1 : undefined}
                {...bind(item.preview)}
              >
                {item.icon}
                <span className="ax-hmq-label">{item.label}</span>
              </button>
              <span className="ax-hmq-sep" aria-hidden="true"> / </span>
            </React.Fragment>
            );
          })}
        </div>
      </div>
      {portal}
    </div>
  );
};

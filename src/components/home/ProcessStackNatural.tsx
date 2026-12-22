'use client';

import React, { useEffect, useRef } from 'react';
import { loadGsap, whenSettled } from '../site/gsap';
import { SectionHeader } from './SectionHeader';
import './process-stack-natural.css';

export type ProcessStep = {
  n: string;
  when: string;
  title: string;
  desc: string;
  out: string[];
};

const DEFAULT_STEPS: ProcessStep[] = [
  {
    n: '01',
    when: 'Days 1-2',
    title: 'Discover & Align',
    desc: 'Brief, audience, and technical constraints locked on one page. No bloated discovery phases.',
    out: ['Scope Map', 'Visual References', 'Fixed Quote'],
  },
  {
    n: '02',
    when: 'Week 1',
    title: 'Art Direction & Prototypes',
    desc: 'Bespoke typography, color palette, and clickable motion studies you can actually feel.',
    out: ['Art Direction', 'Key Viewports', 'Motion Specs'],
  },
  {
    n: '03',
    when: 'Weeks 2-3',
    title: 'Next.js & Motion Build',
    desc: 'Production-grade engineering in Next.js, GSAP, and 2D canvas craft. Tested at 60 FPS on real devices.',
    out: ['Shippable Code', 'Dynamic CMS', 'Lighthouse 95+'],
  },
  {
    n: '04',
    when: 'Week 4',
    title: 'Hardening & Launch',
    desc: 'Cross-browser QA pass, SEO metadata, DNS switch, and a crystal-clean handoff of code you own 100%.',
    out: ['Zero-Downtime Deploy', 'SEO Audit', 'Handoff Pack'],
  },
];

export const ProcessStackNatural: React.FC<{ steps?: ProcessStep[] }> = ({ steps = DEFAULT_STEPS }) => {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    let killed = false;
    let ctxRef: { revert: () => void } | null = null;

    whenSettled(300).then(loadGsap).then(({ gsap, ScrollTrigger }) => {
      if (killed || !el) return;

      const cards = gsap.utils.toArray<HTMLElement>('.psn-card', el);
      ctxRef = gsap.context(() => {
        cards.forEach((card, i) => {
          if (i === cards.length - 1) return; // Last card doesn't need to scale down
          const nextCard = cards[i + 1];

          ScrollTrigger.create({
            trigger: nextCard,
            start: 'top 85%',
            end: 'top 30%',
            scrub: true,
            onUpdate: (self) => {
              const p = self.progress;
              gsap.set(card, {
                scale: 1 - p * 0.05,
                opacity: 1 - p * 0.5,
                filter: `blur(${(p * 4).toFixed(1)}px)`,
                transformOrigin: 'center top',
              });
            },
          });
        });
      }, el);
    });

    return () => {
      killed = true;
      if (ctxRef) ctxRef.revert();
    };
  }, []);

  return (
    <section ref={root} className="ah-process-natural hs-section" id="process" aria-label="Process" data-section="process">
      <div className="hs-container">
        <SectionHeader
          label="Process"
          title={
            <>
              Four steps.
              <em> One straight line.</em>
            </>
          }
          lead="How a studio build moves from brief to launch. Natural rhythm, fixed pricing."
        />

        <div className="psn-stack">
          {steps.map((step, i) => (
            <article
              key={step.n}
              className="psn-card"
              style={{
                ['--idx' as string]: i,
                zIndex: i + 1,
              }}
            >
              <div className="psn-card-inner">
                <div className="psn-header">
                  <span className="psn-num font-display">{step.n}</span>
                  <span className="psn-time">{step.when}</span>
                </div>
                <div className="psn-body">
                  <h3 className="psn-title font-display">{step.title}</h3>
                  <p className="psn-desc">{step.desc}</p>
                  <ul className="psn-chips">
                    {step.out.map((item) => (
                      <li key={item} className="psn-chip">
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ProcessStackNatural;

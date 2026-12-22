'use client';

/**
 * FAQ teaser — shared system, breathing room, smooth accordion.
 */
import React, { useEffect, useRef, useState } from 'react';
import type { FAQItem } from '../../types';
import { loadGsap } from '../site/gsap';
import { SectionHeader } from './SectionHeader';
import { RollButton } from '../site/RollLabel';
import './home-system.css';
import './faq-premium.css';

const OPEN_DURATION = 0.32;
const CLOSE_DURATION = 0.26;

export const FaqTeaser: React.FC<{ faqs: FAQItem[]; onAll: () => void }> = ({ faqs, onAll }) => {
  const items = (faqs || []).slice(0, 4);
  const [openId, setOpenId] = useState<string | null>(null);
  const panelRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const answerRefs = useRef<Record<string, HTMLDivElement | null>>({});

  useEffect(() => {
    if (!items.length) return;
    let killed = false;
    loadGsap().then(({ gsap }) => {
      if (killed) return;
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const dur = (s: number) => (reduced ? 0 : s);

      items.forEach((f) => {
        const panel = panelRefs.current[f.id];
        const answer = answerRefs.current[f.id];
        if (!panel) return;
        const isOpen = openId === f.id;
        if (isOpen) {
          panel.hidden = false;
          gsap.set(panel, { height: 'auto' });
          const h = panel.offsetHeight;
          gsap.fromTo(
            panel,
            { height: 0 },
            {
              height: h,
              duration: dur(OPEN_DURATION),
              ease: 'power2.out',
              onComplete: () => gsap.set(panel, { height: 'auto' }),
            },
          );
          if (answer) {
            gsap.fromTo(
              answer,
              { opacity: 0, y: 6 },
              { opacity: 1, y: 0, duration: dur(OPEN_DURATION), delay: dur(0.05), ease: 'power2.out' },
            );
          }
        } else {
          gsap.to(panel, {
            height: 0,
            duration: dur(CLOSE_DURATION),
            ease: 'power2.inOut',
            onComplete: () => {
              panel.hidden = true;
            },
          });
          if (answer) gsap.to(answer, { opacity: 0, duration: dur(CLOSE_DURATION * 0.7) });
        }
      });
    });
    return () => {
      killed = true;
    };
  }, [openId, items]);

  if (!items.length) return null;

  return (
    <section className="ah-section ah-faq-teaser ah-bleed ah-faq-premium hs-section" aria-label="FAQ">
      <div className="hs-container hs-grid-2">
        <div>
          <SectionHeader
            label="Questions"
            title={
              <>
                Before you
                <em> start.</em>
              </>
            }
            lead="Scope, timing, and how we work — short answers."
          />
          <RollButton label="All questions" className="ah-link faq-all-link" onClick={onAll} />
        </div>

        <ul className="faq-list">
          {items.map((f, i) => {
            const open = openId === f.id;
            return (
              <li key={f.id} className="faq-item">
                <h3 className="faq-h">
                  <button
                    type="button"
                    className="faq-trigger"
                    aria-expanded={open}
                    onClick={() => setOpenId(open ? null : f.id)}
                  >
                    <span className="faq-n">{String(i + 1).padStart(2, '0')}</span>
                    <span>{f.question}</span>
                    <span className={`faq-plus${open ? ' is-open' : ''}`} aria-hidden>
                      <i />
                      <i />
                    </span>
                  </button>
                </h3>
                <div
                  ref={(el) => {
                    panelRefs.current[f.id] = el;
                  }}
                  className="faq-panel"
                  hidden={!open}
                >
                  <div
                    ref={(el) => {
                      answerRefs.current[f.id] = el;
                    }}
                    className="faq-answer"
                  >
                    {f.answer}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
};

'use client';

/**
 * Process — clean 4-step layout in the shared homepage system.
 */
import React from 'react';
import { SectionHeader } from './SectionHeader';
import './home-system.css';
import './process-pinned.css';

export type Step = { n: string; when: string; title: string; desc: string; out: string[] };

export const ProcessPinned: React.FC<{ steps: Step[] }> = ({ steps }) => {
  const list = steps.slice(0, 4);
  return (
    <section id="process" className="ah-process hs-section hs-fit" aria-label="How we work">
      <div className="hs-container">
        <SectionHeader
          label="How we work"
          title={
            <>
              Four steps.
              <em> One clear path.</em>
            </>
          }
          lead="From brief to launch — fixed scope, no surprises."
        />
        <ol className="pp-cards hs-grid-4">
          {list.map((s) => (
            <li key={s.n} className="pp-card hs-card">
              <span className="pp-card-n" aria-hidden>
                {s.n}
              </span>
              <h3 className="pp-card-title">{s.title}</h3>
              <p className="pp-card-line">{s.desc}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
};

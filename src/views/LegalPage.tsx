'use client';
import React from 'react';
import { Split, Kicker } from '../components/v6/r3/ui';
import { PixelBand } from '../components/home5/PixelBand';
import '../components/home5/home5.css';

export type LegalSection = { title: string; body: string[] };

export const LegalPage: React.FC<{
  kicker: string;
  title: string;
  accent: string;
  intro: string;
  sections: LegalSection[];
  updated: string;
}> = ({ kicker, title, accent, intro, sections, updated }) => (
  <div className="ah-page v6-page r3-page">
    <section className="r3-phero r3-phero--short">
      <div className="ah-glow" aria-hidden="true" />
      <div className="r3-wrap">
        <p className="r3-kicker"><span>01</span><i />{kicker}</p>
        <h1 className="r3-d1 r3-anim"><Split text={title} accent={[accent]} /></h1>
        <p className="r3-lead">{intro}</p>
        <p className="r3-lead" style={{ opacity: 0.7 }}>Last updated {updated}. These are commitments for how Anorix will operate, not a claim that every control is already in production.</p>
      </div>
    </section>
    <PixelBand dir="in" />
    <section className="r3-sec r3-light">
      <div className="r3-wrap" style={{ maxWidth: 760, display: 'grid', gap: 40 }}>
        {sections.map((s, i) => (
          <div key={s.title} data-r>
            <Kicker n={String(i + 2).padStart(2, '0')} light>{s.title}</Kicker>
            {s.body.map((p, j) => (
              <p key={j} className="r3-lead">{p}</p>
            ))}
          </div>
        ))}
      </div>
    </section>
    <PixelBand dir="out" />
  </div>
);

export default LegalPage;

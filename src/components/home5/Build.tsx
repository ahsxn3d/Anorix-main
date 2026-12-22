'use client';
import React, { useRef } from 'react';
import { Head } from './Head';
import { useReveal } from './useReveal';

const ROTATE = ['marketing sites', 'client dashboards', '3D web scenes', 'brand systems', 'product UI'];

const ITEMS = [
  { k: 'Web', title: 'Marketing sites', text: 'Custom sites with real motion. No templates.', tags: ['Design', 'Build', 'SEO basics'] },
  { k: 'App', title: 'Dashboards & portals', text: 'Admin panels and portals your team can run.', tags: ['Auth', 'CMS', 'Database'] },
  { k: '3D', title: 'Interactive 3D', text: 'Live 3D that stays smooth on phones.', tags: ['Three.js', 'R3F', 'Shaders'] },
];

export const Build: React.FC = () => {
  const root = useRef<HTMLElement>(null);
  useReveal(root);
  return (
    <section ref={root} className="h5-sec h5-build" id="services" aria-label="What I build">
      <div className="h5-wrap">
        <Head
          n="01"
          label="What I build"
          title={
            <>
              I design and build
              <span className="h5-rotor" aria-label={ROTATE.join(', ')}>
                <span className="h5-rotor-track" aria-hidden="true">
                  {[...ROTATE, ROTATE[0]].map((w, i) => (
                    <em key={i}>{w}</em>
                  ))}
                </span>
              </span>
              <br />
              for founders.
            </>
          }
          lead="One person, design to launch."
        />
        <div className="h5-build-grid">
          {ITEMS.map((it, i) => (
            <article key={it.title} className="h5-card h5-build-card" data-r style={{ ['--i' as string]: i }}>
              <span className="h5-build-k">{it.k}</span>
              <h3>{it.title}</h3>
              <p>{it.text}</p>
              <ul>
                {it.tags.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
              <span className="h5-build-n">0{i + 1}</span>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};

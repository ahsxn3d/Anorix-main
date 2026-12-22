'use client';
import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import type { Demo } from '../data/demos';
import '../components/home5/home5.css';

/** Detail for a work item: concept build or reference demo. */
export const DemoDetailPage: React.FC<{ demo: Demo; next?: Demo }> = ({ demo, next }) => {
  const concept = demo.kind === 'concept';
  return (
    <div className="ah-page v6-page v6-demo">
      <section className="v6-phero h5-sec">
        <div className="h5-wrap">
          <p className="h5-kicker"><Link href="/deployments" className="v6-back">← Work</Link><i /><span className="v6-demo-tag">{concept ? 'Concept' : 'Demo'}</span></p>
          <h1 className="v6-d1 v6-d1-sm">{demo.name}</h1>
          <div className="v6-phero-foot">
            <p className="h5-lead">{demo.desc}</p>
            {demo.url ? (
              <a className="h5-btn h5-btn-solid" href={demo.url} target="_blank" rel="noopener noreferrer" data-cursor="Visit"><span>Visit original site</span></a>
            ) : (
              <Link className="h5-btn h5-btn-solid" href="/contact" data-cursor="Go"><span>Ask about this build</span></Link>
            )}
          </div>
        </div>
      </section>
      <section className="h5-sec v6-demo-sec">
        <div className="h5-wrap">
          <div className="v6-demo-shot"><Image src={demo.image} alt={`${demo.name} homepage`} width={1440} height={900} sizes="(min-width: 1320px) 1320px, 100vw" loading="eager" /></div>
          <dl className="v6-demo-meta">
            {demo.url ? (
              <div><dt>Original</dt><dd><a className="v6-link" href={demo.url} target="_blank" rel="noopener noreferrer">{demo.url.replace(/^https?:\/\//, '')}</a></dd></div>
            ) : (
              <div><dt>Status</dt><dd>Concept preview, not live yet</dd></div>
            )}
            <div><dt>Stack</dt><dd>{demo.stack.length ? demo.stack.join(', ') : 'not verified'}</dd></div>
            <div><dt>Note</dt><dd>{concept ? 'Anorix concept build, designed and built for this portfolio.' : 'Demo placeholder, design by the original site\'s owner.'}</dd></div>
          </dl>
          {next ? <Link href={`/project/${next.slug}`} className="v6-next" data-cursor="Next"><small>Next</small>{next.name}</Link> : null}
        </div>
      </section>
    </div>
  );
};

'use client';
import React from 'react';
import { useRouter } from 'next/navigation';
import { softNavigate } from '@/components/site/navigate';
import { Btn, Split, Kicker } from '../components/v6/r3/ui';
import { tilt, untilt } from '../components/v6/r3/Home';
import { PixelBand } from '../components/home5/PixelBand';
import { PLATFORMS as FILE_PLATFORMS, type Platform } from '../data/platforms';
import '../components/home5/home5.css';
import '../components/v6/platform-story.css';

const Arrow = () => (
  <svg viewBox="0 0 16 16" aria-hidden="true">
    <path d="M3 13L13 3M13 3H5.5M13 3V10.5" fill="none" stroke="currentColor" strokeWidth="1.6" />
  </svg>
);

export const PlatformsPage: React.FC<{ items?: Platform[] }> = ({ items }) => {
  const PLATFORMS = (items ?? FILE_PLATFORMS).filter((p) => p.visible === true);
  const only = PLATFORMS.length === 1 ? PLATFORMS[0] : null;
  const router = useRouter();
  const open = (slug: string) => softNavigate(`/platforms/${slug}`, (h) => router.push(h));

  return (
    <div className="ah-page v6-page r3-page">
      <section className="r3-phero r3-phero--short">
        <div className="ah-glow" aria-hidden="true" />
        <div className="r3-wrap">
          <p className="r3-kicker"><span>01</span><i />Platforms</p>
          <h1 className="r3-d1 r3-anim"><Split text="The Anorix" /> <Split text="system." accent={['system.']} start={11} /></h1>
          <p className="r3-lead">{only ? `${only.name} is the first Anorix product. Other ideas are parked until they are ready.` : 'Products from the studio, listed only when they are ready to show.'}</p>
        </div>
      </section>

      <PixelBand dir="in" />
      <section className="r3-sec r3-light r4-doing">
        <div className="r3-wrap">
          <Kicker n="02" light>{only ? 'The product' : 'Platforms'}</Kicker>
          <h2 className="r3-h2" data-r>{only ? <>The first product is <em>{only.name}.</em></> : <>The Anorix <em>platforms.</em></>}</h2>
          <p className="r3-lead" data-r>{only ? 'Open it to see what it is, what you can do, and how it works.' : 'Open a product to see what it is, what you can do, and how it works.'}</p>
          <div className="r3-doing r4-doing-grid r3-plat-index">
            {PLATFORMS.map((p, i) => (
              <div key={p.slug} className="r4-cell" data-r style={{ ['--i' as string]: i }}>
                <article className="r3-doing-card r4-card" onPointerMove={tilt} onPointerLeave={untilt}>
                  <span className="r4-sweep" aria-hidden="true" />
                  <button type="button" className="r3-wcard-hit" onClick={() => open(p.slug)} aria-label={`Open ${p.name}`} data-cursor="View" data-nori={`pc-${p.slug}`} />
                  <span className="r3-doing-n">{String(i + 1).padStart(2, '0')}</span>
                  <span className="r3-tag">{p.badge}</span>
                  <h3>{p.name}</h3>
                  <p>{p.tagline}</p>
                  <p className="r3-lead">{p.summary}</p>
                  <ul>
                    <li>{p.kicker}</li>
                    <li>{p.domain}</li>
                  </ul>
                  <span className="r3-wcard-go" aria-hidden="true">Open {p.name}<Arrow /></span>
                </article>
              </div>
            ))}
          </div>
        </div>
      </section>
      <PixelBand dir="out" />

      <section className="r3-endcta">
        <div className="r3-wrap r3-endcta-in">
          <h2 className="r3-h2">Want a site, or to follow a platform? <em>Say hello.</em></h2>
          <div className="r3-endcta-acts">
            <Btn href="/contact" label="Start a project" variant="solid" size="lg" arrow cursor="Go" />
            <Btn href="/about" label="About Ahsan" variant="ghost" size="lg" />
          </div>
        </div>
      </section>
    </div>
  );
};

export default PlatformsPage;

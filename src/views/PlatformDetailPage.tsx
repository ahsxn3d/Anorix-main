'use client';
import React, { useState } from 'react';
import Link from 'next/link';
import { Btn, Split, Kicker } from '../components/v6/r3/ui';
import { PixelBand } from '../components/home5/PixelBand';
import { PLATFORMS, type Platform } from '../data/platforms';
import { getPlatformDemo } from '../data/platform-demos';
import { PlatformShowcase } from '../components/v6/PlatformShowcase';
import { PlatformDemoPanel } from '../components/v6/PlatformDemo';
import '../components/home5/home5.css';
import '../components/v6/platform-story.css';

export const PlatformDetailPage: React.FC<{ platform: Platform }> = ({ platform: p }) => {
  const idx = Math.max(0, PLATFORMS.findIndex((x) => x.slug === p.slug));
  const next = PLATFORMS[(idx + 1) % PLATFORMS.length];
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const demo = getPlatformDemo(p.slug);

  return (
    <div className="ah-page v6-page r3-page">
      <section className="r3-phero">
        <div className="ah-glow" aria-hidden="true" />
        <div className="r3-wrap">
          <div className="r3-plat-hero-grid">
            <div className="r3-plat-hero-copy">
              <p className="r3-kicker">
                <Link href="/platforms" className="v6-back">← Platforms</Link>
                <i />
                <span className="r3-tag">{p.badge}</span>
              </p>
              <h1 className="r3-d1 r3-anim"><Split text={p.name} /></h1>
              <p className="r3-lead">{p.tagline}</p>
            </div>
            {p.visual ? (
              <figure className="r3-plat-visual" data-r>
                <img src={p.visual.src} alt={p.visual.alt} />
                <figcaption>{p.visual.caption}</figcaption>
              </figure>
            ) : (
              <div className="r3-plat-visual r3-plat-placeholder" data-r>
                <strong>{p.name}</strong>
                <span>{p.tagline}</span>
              </div>
            )}
          </div>
          <div className="r3-plat-strip">
            <div><b>{p.kicker}</b><span>Role in the system</span></div>
            <div><b>{p.domain}</b><span>Intended home</span></div>
            <div><b>{p.badge}</b><span>Status today</span></div>
          </div>
        </div>
      </section>

      <PixelBand dir="in" />
      <section className="r3-sec r3-light">
        <div className="r3-wrap r3-plat-stack">
          <div className="r3-plat-prose">
            <Kicker n="02" light>What it is</Kicker>
            <h2 className="r3-h2" data-r>What this platform is for.</h2>
            <p className="r3-lead" data-r>{p.summary}</p>
            <p className="r3-lead" data-r>{p.what}</p>
          </div>
          <div className="r3-plat-prose">
            <Kicker n="03" light>The story so far</Kicker>
            <h2 className="r3-h2" data-r>How it exists today.</h2>
            <p className="r3-lead" data-r>{p.story}</p>
          </div>
        </div>
      </section>
      <PixelBand dir="out" />

      <section className="r3-sec">
        <div className="r3-wrap">
          <Kicker n="04">Inside the idea</Kicker>
          <h2 className="r3-h2" data-r>Hover a feature. <em>The picture changes.</em></h2>
          <PlatformShowcase name={p.name} features={p.tabs} />
          {demo ? (
            <div className="r3-plat-block">
              <Kicker n="05">Try the idea</Kicker>
              <h2 className="r3-h2" data-r>
                {demo.kind === 'chat' ? <>Ask. Think. <em>Then learn.</em></> : <>Inside the <em>workspace.</em></>}
              </h2>
              <PlatformDemoPanel demo={demo} />
            </div>
          ) : null}
        </div>
      </section>

      <PixelBand dir="in" />
      <section className="r3-sec r3-light">
        <div className="r3-wrap r3-plat-stack">
          <div>
            <Kicker n="06" light>How it is meant to work</Kicker>
            <h2 className="r3-h2" data-r>A simple flow.</h2>
            <ol className="r3-plat-steps">
              {p.steps.map((s) => (
                <li key={s.n} data-r>
                  <b>{s.n}</b>
                  <div>
                    <h3 className="r3-h2">{s.title}</h3>
                    <p className="r3-lead">{s.body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
          <div>
            <Kicker n="07" light>Walkthrough</Kicker>
            <h2 className="r3-h2" data-r>See the <em>flow.</em></h2>
            <div className="r3-plat-video" data-r>
              <p className="r3-lead" style={{ margin: 0, maxWidth: '46ch' }}>{p.videoNote}</p>
            </div>
          </div>
        </div>
      </section>
      <PixelBand dir="out" />

      <section className="r3-sec">
        <div className="r3-wrap">
          <Kicker n="08">Status and roadmap</Kicker>
          <h2 className="r3-h2" data-r>Where it stands, <em>in plain words.</em></h2>
          <p className="r3-lead" data-r>{p.status} {p.next}</p>
          <div className="r3-plat-road">
            {p.roadmap.map((r) => (
              <article key={r.title} className={r.state === 'now' ? 'is-now' : undefined} data-r>
                <span className="r3-tag">{r.state === 'now' ? 'Now' : r.state === 'next' ? 'Next' : 'Later'}</span>
                <h3 className="r3-h2">{r.title}</h3>
                <p className="r3-lead">{r.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <PixelBand dir="in" />
      <section className="r3-sec r3-light">
        <div className="r3-wrap">
          <Kicker n="09" light>Questions</Kicker>
          <h2 className="r3-h2" data-r>Straight answers.</h2>
          <ul className="r3-plat-faq">
            {p.faqs.map((f, i) => (
              <li key={f.q}>
                <button type="button" aria-expanded={openFaq === i} onClick={() => setOpenFaq(openFaq === i ? null : i)}>
                  <span>{f.q}</span>
                  <span aria-hidden="true">{openFaq === i ? '–' : '+'}</span>
                </button>
                {openFaq === i ? <p>{f.a}</p> : null}
              </li>
            ))}
          </ul>
        </div>
      </section>
      <PixelBand dir="out" />

      <section className="r3-endcta">
        <div className="r3-wrap r3-endcta-in">
          <h2 className="r3-h2">{next && next.slug !== p.slug ? <>Next: <em>{next.name}</em></> : <>Want to follow this? <em>Write to me.</em></>}</h2>
          <div className="r3-endcta-acts">
            {next && next.slug !== p.slug ? (
              <Btn href={`/platforms/${next.slug}`} label={`Open ${next.name}`} variant="solid" size="lg" arrow cursor="Next" />
            ) : null}
            <Btn href="/contact" label="Ask about this" variant="cream" size="lg" />
            <Btn href="/platforms" label="All platforms" variant="ghost" size="lg" />
          </div>
        </div>
      </section>
    </div>
  );
};

export default PlatformDetailPage;

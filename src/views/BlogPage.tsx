'use client';
import React from 'react';
import { useRouter } from 'next/navigation';
import { softNavigate } from '@/components/site/navigate';
import { Btn, Split, Kicker } from '../components/v6/r3/ui';
import { PixelBand } from '../components/home5/PixelBand';
import type { BlogPost } from '../data/posts';
import '../components/home5/home5.css';

const fmt = (iso: string) =>
  new Date(iso + 'T00:00:00').toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'Asia/Karachi' });

export const BlogPage: React.FC<{ posts: BlogPost[] }> = ({ posts }) => {
  const router = useRouter();
  return (
    <div className="ah-page v6-page r3-page">
      <section className="r3-phero r3-phero--short">
        <div className="ah-glow" aria-hidden="true" />
        <div className="r3-wrap">
          <p className="r3-kicker"><span>01</span><i />Blog</p>
          <h1 className="r3-d1 r3-anim"><Split text="Studio" /> <Split text="notes." accent={['notes.']} start={7} /></h1>
          <p className="r3-lead">Short writing from me, when I have something worth publishing. No filler posts.</p>
        </div>
      </section>

      <PixelBand dir="in" />
      <section className="r3-sec r3-light">
        <div className="r3-wrap">
          {posts.length === 0 ? (
            <div data-r>
              <p className="r3-lead">Notes will appear here when I have something worth publishing.</p>
            </div>
          ) : (
            <>
              <Kicker n="02" light>Latest</Kicker>
              <ol className="r3-faq-list" style={{ listStyle: 'none', padding: 0, margin: '28px 0 0' }}>
                {posts.map((p, i) => (
                  <li key={p.slug} data-r style={{ ['--i' as string]: i, borderTop: '1px solid var(--ah-line)', padding: '22px 0' }}>
                    <button
                      type="button"
                      className="r3-idx-row"
                      style={{ width: '100%', textAlign: 'left', background: 'none', border: 0, cursor: 'pointer', color: 'inherit' }}
                      onClick={() => softNavigate(`/blog/${p.slug}`, (h) => router.push(h))}
                      data-cursor="Read"
                    >
                      <span className="r3-idx-n">{String(i + 1).padStart(2, '0')}</span>
                      <span className="r3-idx-t">{p.title}</span>
                      <span className="r3-idx-s">{fmt(p.date)}</span>
                    </button>
                    <p className="r3-lead" style={{ marginTop: 8 }}>{p.description}</p>
                  </li>
                ))}
              </ol>
            </>
          )}
        </div>
      </section>
      <PixelBand dir="out" />

      <section className="r3-endcta">
        <div className="r3-wrap r3-endcta-in">
          <h2 className="r3-h2">A question, or a project? <em>Write to me.</em></h2>
          <div className="r3-endcta-acts">
            <Btn href="/contact" label="Start a project" variant="solid" size="lg" arrow cursor="Go" />
          </div>
        </div>
      </section>
    </div>
  );
};

export default BlogPage;

'use client';
import React from 'react';
import Link from 'next/link';
import { Btn, Split } from '../components/v6/r3/ui';
import { PixelBand } from '../components/home5/PixelBand';
import type { BlogPost } from '../data/posts';
import '../components/home5/home5.css';

const fmt = (iso: string) =>
  new Date(iso + 'T00:00:00').toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'Asia/Karachi' });

export const BlogPostPage: React.FC<{ post: BlogPost }> = ({ post }) => (
  <div className="ah-page v6-page r3-page">
    <section className="r3-phero r3-phero--short">
      <div className="ah-glow" aria-hidden="true" />
      <div className="r3-wrap">
        <p className="r3-kicker"><Link href="/blog" className="v6-back">← Blog</Link><i /><span>{fmt(post.date)}</span></p>
        <h1 className="r3-d1 r3-anim" style={{ maxWidth: '16ch' }}><Split text={post.title} /></h1>
        <p className="r3-lead">{post.description}</p>
      </div>
    </section>
    <PixelBand dir="in" />
    <section className="r3-sec r3-light">
      <div className="r3-wrap" style={{ maxWidth: 720 }}>
        {post.body.map((para, i) => (
          <p key={i} className="r3-lead" data-r style={{ maxWidth: '62ch' }}>{para}</p>
        ))}
        <div className="r3-endcta-acts" style={{ marginTop: 48 }} data-r>
          <Btn href="/blog" label="All notes" variant="ink" />
        </div>
      </div>
    </section>
    <PixelBand dir="out" />
  </div>
);

export default BlogPostPage;

'use client';
import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Btn, Split } from '../components/v6/r3/ui';
import { PixelBand } from '../components/home5/PixelBand';
import type { TemplateKit } from '../data/templates';
import '../components/home5/home5.css';

const money = (n: number) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n);

export const TemplateDetailPage: React.FC<{ item: TemplateKit }> = ({ item }) => (
  <div className="ah-page v6-page r3-page">
    <section className="r3-phero r3-phero--short">
      <div className="ah-glow" aria-hidden="true" />
      <div className="r3-wrap">
        <p className="r3-kicker"><Link href="/templates" className="v6-back">← Templates</Link><i /><span>{money(item.priceUSD)}</span></p>
        <h1 className="r3-d1 r3-anim" style={{ maxWidth: '16ch' }}><Split text={item.title} /></h1>
        <p className="r3-lead">{item.description}</p>
      </div>
    </section>
    <PixelBand dir="in" />
    <section className="r3-sec r3-light">
      <div className="r3-wrap" style={{ maxWidth: 760 }}>
        {item.image ? (
          <div data-r style={{ position: 'relative', aspectRatio: '16 / 10', marginBottom: 32, overflow: 'hidden' }}>
            <Image src={item.image} alt="" fill sizes="(min-width: 760px) 760px, 100vw" />
          </div>
        ) : null}
        {item.stack.length ? (
          <p className="r3-lead" data-r>{item.stack.join(' · ')}</p>
        ) : null}
        <div className="r3-endcta-acts" style={{ marginTop: 48 }} data-r>
          {item.checkoutUrl ? (
            <Btn href={item.checkoutUrl} label={`Buy — ${money(item.priceUSD)}`} variant="solid" size="lg" arrow cursor="Buy" />
          ) : null}
          <Btn href="/templates" label="All kits" variant="ink" />
        </div>
      </div>
    </section>
    <PixelBand dir="out" />
  </div>
);

export default TemplateDetailPage;

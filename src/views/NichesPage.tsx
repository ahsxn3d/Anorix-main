'use client';
import React from 'react';
import { Btn, Split, Kicker } from '../components/v6/r3/ui';
import { PixelBand } from '../components/home5/PixelBand';
import '../components/home5/home5.css';

export const NichesPage: React.FC = () => (
  <div className="ah-page v6-page r3-page">
    <section className="r3-phero r3-phero--short">
      <div className="ah-glow" aria-hidden="true" />
      <div className="r3-wrap">
        <p className="r3-kicker"><span>01</span><i />Niche sites</p>
        <h1 className="r3-d1 r3-anim"><Split text="Niche" /> <Split text="sites." accent={['sites.']} start={6} /></h1>
      </div>
    </section>
    <PixelBand dir="in" />
    <section className="r3-sec r3-light r3-svc">
      <div className="r3-wrap">
        <div className="r3-svc-head">
          <Kicker n="02" light>Coming next</Kicker>
          <h2 className="r3-h2">Fixed-price website packages for one niche, launching soon</h2>
        </div>
        <div className="r3-endcta-acts" style={{ marginTop: 28 }}>
          <Btn href="/contact?package=niche" label="Start a project" variant="solid" size="lg" arrow cursor="Go" />
        </div>
      </div>
    </section>
    <PixelBand dir="out" />
  </div>
);

export default NichesPage;

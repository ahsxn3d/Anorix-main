import React from 'react';
import './ThankYouSkeleton.css';

const Bone: React.FC<{ className?: string }> = ({ className }) => (
  <span className={`ty-skel-bone${className ? ` ${className}` : ''}`} aria-hidden="true" />
);

/** Layout-shaped stand-in for ThankYouPage: short hero, recap card, next steps, FAQ. */
export const ThankYouSkeleton: React.FC = () => (
  <div className="ah-page v6-page r3-page ty-skel" aria-busy="true" aria-live="polite">
    <p className="sr-only">Loading</p>
    <section className="r3-phero r3-phero--short">
      <div className="r3-wrap ty-skel-hero">
        <Bone className="ty-skel-kicker" />
        <Bone className="ty-skel-title" />
        <Bone className="ty-skel-lede" />
        <div className="ty-skel-actions">
          <Bone className="ty-skel-btn" />
          <Bone className="ty-skel-btn" />
        </div>
      </div>
    </section>
    <section className="r3-sec r3-light r4-next">
      <div className="r3-wrap" style={{ display: 'grid', gap: 48 }}>
        <div className="r4-card r4-next-card ty-skel-card">
          <Bone className="ty-skel-kicker" />
          <Bone className="ty-skel-line ty-skel-wide" />
          <Bone className="ty-skel-line" />
          <Bone className="ty-skel-line ty-skel-wide" />
        </div>
        <div>
          <Bone className="ty-skel-kicker" />
          <Bone className="ty-skel-title" />
          <Bone className="ty-skel-lede" />
        </div>
        <div className="ty-skel-faq">
          <Bone className="ty-skel-faq-row" />
          <Bone className="ty-skel-faq-row" />
          <Bone className="ty-skel-faq-row" />
          <Bone className="ty-skel-faq-row" />
        </div>
      </div>
    </section>
  </div>
);

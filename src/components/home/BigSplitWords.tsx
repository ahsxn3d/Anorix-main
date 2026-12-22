'use client';

import React from 'react';
import './big-split-words.css';

export const BigSplitWords: React.FC = () => {
  return (
    <section className="ah-split-words" aria-label="Digital Craft" data-section="split-words">
      <div className="split-words-inner">
        <div className="split-word-card split-word-left" data-cursor="Discover">
          <div className="split-word-layer">
            <span className="split-word-text font-display">RADICAL</span>
          </div>
          <div className="split-word-fx" aria-hidden="true" />
        </div>

        <div className="split-word-card split-word-right" data-cursor="Discover">
          <div className="split-word-layer">
            <span className="split-word-text font-display">PRECISION</span>
          </div>
          <div className="split-word-fx" aria-hidden="true" />
        </div>
      </div>
    </section>
  );
};

export default BigSplitWords;

import React from 'react';
import { HERO_FRAMES } from './HeroRibbon';

/** Original Anorix studio canvas revealed by the circular lens. */
export const StudioUnderlay: React.FC = () => (
  <div className="ax-studio-under" aria-hidden="true">
    <svg className="ax-studio-wire" viewBox="0 0 1200 720" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id="ax-studio-horizon" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#ff6b4c" stopOpacity="0" />
          <stop offset="0.5" stopColor="#ff6b4c" stopOpacity="0.9" />
          <stop offset="1" stopColor="#fffde2" stopOpacity="0" />
        </linearGradient>
      </defs>
      <g fill="none" stroke="rgba(255,253,226,0.16)" strokeWidth="1">
        {Array.from({ length: 9 }, (_, i) => (
          <path key={`v-${i}`} d={`M${80 + i * 130} 40 L${40 + i * 150} 680`} />
        ))}
        {Array.from({ length: 7 }, (_, i) => (
          <path key={`h-${i}`} d={`M40 ${90 + i * 90} H1160`} />
        ))}
      </g>
      <g fill="none" stroke="#ff6b4c" strokeWidth="1.4" opacity="0.85">
        <ellipse cx="600" cy="340" rx="210" ry="210" />
        <ellipse cx="600" cy="340" rx="210" ry="78" />
        <ellipse cx="600" cy="340" rx="78" ry="210" />
        <ellipse cx="600" cy="340" rx="148" ry="148" transform="rotate(28 600 340)" />
        <path d="M390 340 C470 250, 730 250, 810 340 C730 430, 470 430, 390 340" />
      </g>
      <path d="M80 520 C280 470, 520 560, 760 500 S1080 430, 1140 470" fill="none" stroke="url(#ax-studio-horizon)" strokeWidth="2" />
      <circle cx="600" cy="340" r="8" fill="#fffde2" />
    </svg>
    <div className="ax-studio-board">
      {HERO_FRAMES.map((frame) => (
        <figure key={frame.src}>
          <img src={frame.src} alt="" width={960} height={720} decoding="async" />
        </figure>
      ))}
    </div>
  </div>
);

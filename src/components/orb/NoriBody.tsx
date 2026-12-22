/**
 * Nex's body: layered CSS glass + an SVG face. Pure markup; the wrapper drives it with
 * data-mood / data-talking / data-tint and CSS vars (--lx, --ly, --talk, --glow-rgb).
 */
import React from 'react';
import { MiniOrb } from './MiniOrb';

export const NoriBody: React.FC = () => (
  <span className="nori-body" aria-hidden="true">
    <MiniOrb />
    <span className="nori-core" />
    <span className="nori-liquid"><i /><i /><i /></span>
    <span className="nori-swirl" />
    <span className="nori-ring" />
    <svg className="nori-face" viewBox="0 0 100 100">
      <g className="nori-brows"><path className="b-l" d="M29 31 Q35.5 28 42 31" /><path className="b-r" d="M58 31 Q64.5 28 71 31" /></g>
      <g className="nori-cheeks"><ellipse cx="27" cy="62" rx="7" ry="4" /><ellipse cx="73" cy="62" rx="7" ry="4" /></g>
      <g className="nori-eyes">
        <g className="nori-eye nori-eye-l">
          <rect className="e-open" x="30" y="37" width="11" height="18" rx="5.5" />
          <circle className="e-glint" cx="38.2" cy="41.5" r="1.8" />
          <path className="e-happy" d="M29.5 50 Q35.5 41 41.5 50" />
          <path className="e-sleep" d="M29.5 49 Q35.5 53 41.5 49" />
        </g>
        <g className="nori-eye nori-eye-r">
          <rect className="e-open" x="59" y="37" width="11" height="18" rx="5.5" />
          <circle className="e-glint" cx="67.2" cy="41.5" r="1.8" />
          <path className="e-happy" d="M58.5 50 Q64.5 41 70.5 50" />
          <path className="e-sleep" d="M58.5 49 Q64.5 53 70.5 49" />
        </g>
      </g>
      <g className="nori-mouth">
        <path className="m-smile" d="M43 64 Q50 70.5 57 64" />
        <ellipse className="m-o" cx="50" cy="66" rx="4.2" ry="4.6" />
        <path className="m-laugh" d="M40.5 61.5 Q50 77 59.5 61.5 Z" />
        <path className="m-flat" d="M45 66 Q50 67.5 55 66" />
        <path className="m-smirk" d="M44 66.5 Q51 68.5 57.5 62.5" />
        <path className="m-frown" d="M44 68.5 Q50 63 56 68.5" />
        <path className="m-wobble" d="M43 66 Q46.5 63.5 50 66 T57 66" />
        <path className="m-grin" d="M41 62 Q50 75 59 62" />
      </g>
      <path className="nori-drop" d="M80 24 Q84 31 80 34 Q76 31 80 24 Z" />
      <g className="nori-spark"><path d="M84 18 l1.6 4 4 1.6 -4 1.6 -1.6 4 -1.6 -4 -4 -1.6 4 -1.6 Z" /><path d="M14 30 l1 2.6 2.6 1 -2.6 1 -1 2.6 -1 -2.6 -2.6 -1 2.6 -1 Z" /></g>
      <g className="nori-dots"><circle cx="70" cy="25" r="1.6" /><circle cx="76" cy="19" r="2.1" /><circle cx="83" cy="13" r="2.6" /></g>
    </svg>
    <span className="nori-sheen" />
    <span className="nori-shine" />
    <span className="nori-spec" />
  </span>
);

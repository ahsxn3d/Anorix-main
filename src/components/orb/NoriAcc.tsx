'use client';
/** Nex's click accessories (hat / glasses / phone) + an espresso cup that shows only while a coffee line plays.
 *  Drawn in the orb's own 100x100 box (overflow visible), so it scales with Nex and never crops. */
import React from 'react';

export type NoriAccId = 'none' | 'hat' | 'glasses' | 'phone';
export const ACCS: NoriAccId[] = ['none', 'hat', 'glasses', 'phone'];

export const NoriAcc: React.FC<{ acc: NoriAccId; sip: boolean }> = ({ acc, sip }) => (
  <svg className="nori-acc" viewBox="0 0 100 100" aria-hidden="true">
    {acc === 'hat' ? (
      <g key="hat" className="nori-acc-in">
        <ellipse cx="50" cy="13" rx="31" ry="6.5" fill="#14161c" />
        <path d="M33 13 L35.5 -14 Q50 -19 64.5 -14 L67 13 Z" fill="#1d2029" />
        <path d="M34.6 3.5 Q50 7.5 65.4 3.5 L65.9 9 Q50 13 34.1 9 Z" fill="#ff6b4c" />
      </g>
    ) : null}
    {acc === 'glasses' ? (
      <g key="gl" className="nori-acc-in" fill="rgba(20,22,28,.18)" stroke="#14161c" strokeWidth="3" strokeLinejoin="round">
        <rect x="24" y="36" width="22" height="18" rx="7" />
        <rect x="54" y="36" width="22" height="18" rx="7" />
        <path d="M46 43 Q50 40 54 43" fill="none" />
        <path d="M24 42 L12 38 M76 42 L88 38" fill="none" />
      </g>
    ) : null}
    {acc === 'phone' ? (
      <g key="ph" className="nori-acc-in" transform="rotate(14 96 66)">
        <rect x="86" y="48" width="20" height="34" rx="4.5" fill="#14161c" />
        <rect x="88.5" y="52" width="15" height="25" rx="2" fill="#6aa8ff" />
        <rect x="93" y="49.6" width="6" height="1.4" rx=".7" fill="#3a3f4c" />
        <path d="M91 60 h9 M91 64 h6 M91 68 h8" stroke="#fffde2" strokeWidth="1.6" strokeLinecap="round" />
      </g>
    ) : null}
    {sip ? (
      <g key="cup" className="nori-acc-in nori-acc-cup">
        <path d="M-6 70 h20 l-2.5 15 a3 3 0 0 1 -3 2.6 h-9 a3 3 0 0 1 -3 -2.6 Z" fill="#fffde2" stroke="#14161c" strokeWidth="1.6" />
        <path d="M14 73 q6 0 5.5 5 q-.5 4 -6.5 4" fill="none" stroke="#14161c" strokeWidth="1.6" />
        <ellipse cx="4" cy="70" rx="10" ry="2.2" fill="#5a3522" />
        <path className="nori-acc-steam" d="M0 64 q-3 -4 0 -8 q3 -4 0 -8 M7 64 q-3 -4 0 -8 q3 -4 0 -8" fill="none" stroke="rgba(255,253,226,.7)" strokeWidth="1.5" strokeLinecap="round" />
      </g>
    ) : null}
  </svg>
);

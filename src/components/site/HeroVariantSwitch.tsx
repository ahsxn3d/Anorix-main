'use client';

import React from 'react';

export type HeroVariant = 'ribbon' | 'abhay';

export const HeroVariantSwitch: React.FC<{
  variant: HeroVariant;
  onChange: (next: HeroVariant) => void;
}> = ({ variant, onChange }) => (
  <div className="ax-hero-switch" role="group" aria-label="Hero preview">
    <span>Hero:</span>
    <button type="button" className={variant === 'ribbon' ? 'is-on' : ''} aria-pressed={variant === 'ribbon'} onClick={() => onChange('ribbon')}>Ribbon</button>
    <span aria-hidden="true">|</span>
    <button type="button" className={variant === 'abhay' ? 'is-on' : ''} aria-pressed={variant === 'abhay'} onClick={() => onChange('abhay')}>Abhay</button>
  </div>
);

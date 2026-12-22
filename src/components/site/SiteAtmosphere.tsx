'use client';
import React from 'react';
import './site-atmosphere.css';

/**
 * The homepage hero surface as one reusable fixed layer: the same #070b14 ground, the same coral + teal
 * glow fields (sizes, positions, alphas and the slow drift copied from .ah-glow), plus subtle fine-grain texture.
 * Used behind the loading screen and behind /sign-in, /sign-up and the password pages.
 * `sync` aligns the glow drift with the hero's (which has been running since page load) so a hand-off has no jump.
 */
export const SiteAtmosphere: React.FC<{ sync?: boolean; className?: string; style?: React.CSSProperties }> = ({ sync = false, className, style }) => {
  const delay = sync && typeof performance !== 'undefined' ? '-' + (performance.now() / 1000).toFixed(2) + 's' : '0s';
  return (
    <div className={'ax-atmos' + (className ? ' ' + className : '')} style={{ ['--ax-sync' as string]: delay, ...style }} aria-hidden="true">
      <div className="ax-atmos-glow" />
    </div>
  );
};

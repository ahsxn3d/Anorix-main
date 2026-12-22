import React from 'react';

/** Shared section head: index + label, display title with serif accent, short lead. */
export const Head: React.FC<{ n: string; label: string; title: React.ReactNode; lead?: string; side?: React.ReactNode }> = ({ n, label, title, lead, side }) => (
  <header className="h5-head">
    <div className="h5-head-main">
      <p className="h5-kicker" data-r style={{ ['--i' as string]: 0 }}>
        <span>{n}</span>
        <i />
        {label}
      </p>
      <h2 className="h5-title" data-r style={{ ['--i' as string]: 1 }}>{title}</h2>
      {lead ? <p className="h5-lead" data-r style={{ ['--i' as string]: 2 }}>{lead}</p> : null}
    </div>
    {side ? <div className="h5-head-side" data-r style={{ ['--i' as string]: 3 }}>{side}</div> : null}
  </header>
);

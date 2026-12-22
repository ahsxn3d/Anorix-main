'use client';

import React from 'react';
import './home-system.css';

type Props = {
  label: string;
  title: React.ReactNode;
  lead?: string;
  id?: string;
};

/** Shared homepage section header: small label + serif H2 + one short line. */
export const SectionHeader: React.FC<Props> = ({ label, title, lead, id }) => (
  <header className="hs-head">
    <p className="hs-label">{label}</p>
    <h2 id={id} className="hs-title">
      {title}
    </h2>
    {lead ? <p className="hs-lead">{lead}</p> : null}
  </header>
);

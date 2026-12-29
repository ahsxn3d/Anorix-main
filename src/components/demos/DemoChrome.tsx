'use client';

import React from 'react';
import Link from 'next/link';
import './demos.css';

export const DemoChrome: React.FC<{ kicker: string; title: string; lead: string; children: React.ReactNode }> = ({ kicker, title, lead, children }) => (
  <div className="ax-demo">
    <div className="ax-demo-top">
      <Link href="/work" className="ax-demo-back">Back to work</Link>
      <p className="ax-demo-kicker">{kicker}</p>
      <h1>{title}</h1>
      <p className="ax-demo-lead">{lead}</p>
    </div>
    {children}
  </div>
);

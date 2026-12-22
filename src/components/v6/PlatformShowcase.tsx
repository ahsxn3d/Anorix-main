'use client';

import React, { useState } from 'react';
import type { PlatformTab } from '../../data/platforms';
import { FeatureMock } from './platform-mocks';

export function PlatformShowcase({ name, features }: { name: string; features: PlatformTab[] }) {
  const [active, setActive] = useState(features[0]?.id || '');
  const current = features.find((f) => f.id === active) || features[0];
  if (!current) return null;

  const pick = (id: string) => setActive(id);

  return (
    <div className="r3-plat-show">
      <div className="r3-plat-feats" role="tablist" aria-label={`${name} features`}>
        {features.map((f, i) => {
          const on = f.id === current.id;
          return (
            <button
              key={f.id}
              type="button"
              role="tab"
              aria-selected={on}
              className={`r3-plat-feat${on ? ' is-on' : ''}`}
              onMouseEnter={() => pick(f.id)}
              onFocus={() => pick(f.id)}
              onClick={() => pick(f.id)}
            >
              <small>{String(i + 1).padStart(2, '0')}</small>
              <b>{f.title}</b>
              <p>{f.body}</p>
            </button>
          );
        })}
      </div>
      <div className="r3-plat-stage" role="tabpanel" aria-live="polite">
        {features.map((f) => (
          <div key={f.id} className={`r3-plat-stage-item${f.id === current.id ? ' is-on' : ''}`}>
            <FeatureMock scene={f.id} prefix="show-" title={f.title} />
          </div>
        ))}
      </div>
    </div>
  );
}

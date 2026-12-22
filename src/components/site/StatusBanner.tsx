'use client';
import React, { useState } from 'react';
import { STATUS_BANNER } from '@/config/flags';

/**
 * Slim banking/fintech-style status banner controlled via STATUS_BANNER in src/config/flags.ts.
 * Hidden when enabled is false so the healthy site stays uncluttered.
 */
export const StatusBanner: React.FC = () => {
  const [dismissed, setDismissed] = useState(false);
  if (!STATUS_BANNER.enabled || dismissed) return null;

  const dotColor =
    STATUS_BANNER.tone === 'teal' ? '#44c5ab'
    : STATUS_BANNER.tone === 'coral' ? '#ff6b4c'
    : '#f5b942';

  return (
    <div
      role="status"
      aria-live="polite"
      className="ax-status-banner"
      style={{
        position: 'fixed',
        top: 12,
        left: '50%',
        transform: 'translateX(-50%)',
        zIndex: 920,
        maxWidth: 'min(92vw, 680px)',
        display: 'inline-flex',
        alignItems: 'center',
        gap: 10,
        padding: '8px 14px 8px 12px',
        borderRadius: 999,
        background: 'rgba(10, 15, 28, 0.82)',
        border: '1px solid rgba(255, 253, 226, 0.14)',
        backdropFilter: 'blur(22px) saturate(160%)',
        WebkitBackdropFilter: 'blur(22px) saturate(160%)',
        color: '#fffde2',
        fontFamily: "var(--ah-display, 'Inter Tight', system-ui, sans-serif)",
        fontSize: 13,
        lineHeight: 1.3,
        boxShadow: '0 14px 36px -14px rgba(0, 0, 0, 0.65)',
      }}
    >
      <span
        aria-hidden="true"
        style={{
          width: 8,
          height: 8,
          borderRadius: '50%',
          background: dotColor,
          boxShadow: `0 0 0 4px ${dotColor}26`,
          flexShrink: 0,
        }}
      />
      <strong style={{ fontWeight: 600, letterSpacing: '-0.01em', whiteSpace: 'nowrap' }}>
        {STATUS_BANNER.label}:
      </strong>
      <span style={{ color: 'rgba(255, 253, 226, 0.82)' }}>{STATUS_BANNER.message}</span>
      <button
        type="button"
        onClick={() => setDismissed(true)}
        aria-label="Dismiss status notice"
        style={{
          marginLeft: 4,
          background: 'transparent',
          border: 0,
          color: 'rgba(255, 253, 226, 0.62)',
          cursor: 'pointer',
          padding: '2px 6px',
          fontSize: 15,
          lineHeight: 1,
        }}
      >
        ×
      </button>
    </div>
  );
};

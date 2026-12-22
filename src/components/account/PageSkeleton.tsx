'use client';

import React from 'react';

export type SkeletonKind =
  | 'overview'
  | 'list'
  | 'inbox'
  | 'orders'
  | 'order'
  | 'invoices'
  | 'meetings'
  | 'packages'
  | 'brief'
  | 'files'
  | 'profile';

const Bone: React.FC<{ className?: string }> = ({ className }) => (
  <span className={`cd-skel${className ? ` ${className}` : ''}`} aria-hidden="true" />
);

const Head: React.FC = () => (
  <div className="cd-pagehead cd-skel-head">
    <Bone className="cd-skel-title" />
    <Bone className="cd-skel-lede" />
  </div>
);

const Card: React.FC<{ className?: string; children: React.ReactNode }> = ({ className, children }) => (
  <div className={`cd-card ax-glass${className ? ` ${className}` : ''}`}>{children}</div>
);

function OrderRowBones({ rows = 4 }: { rows?: number }) {
  return (
    <ul className="cd-order-list cd-skel-order-list">
      {Array.from({ length: rows }, (_, i) => (
        <li key={i}>
          <div className="cd-order-row ax-glass">
            <span className="cd-order-row-main">
              <Bone className="cd-skel-line cd-skel-wide" />
              <Bone className="cd-skel-line cd-skel-short" />
            </span>
            <span className="cd-order-row-cell">
              <Bone className="cd-skel-kicker" />
              <Bone className="cd-skel-line" />
            </span>
            <span className="cd-order-row-cell">
              <Bone className="cd-skel-kicker" />
              <Bone className="cd-skel-line" />
            </span>
            <span className="cd-order-row-cell">
              <Bone className="cd-skel-kicker" />
              <Bone className="cd-skel-line cd-skel-short" />
            </span>
          </div>
        </li>
      ))}
    </ul>
  );
}

export const PageSkeleton: React.FC<{ kind: SkeletonKind }> = ({ kind }) => {
  const label = 'Loading';

  if (kind === 'inbox') {
    return (
      <div className="cd-inbox cd-skel-page" aria-busy="true" aria-live="polite">
        <p className="sr-only">{label}</p>
        <aside className="cd-inbox-list ax-glass">
          <div className="cd-inbox-list-head">
            <header className="cd-inbox-list-title">
              <Bone className="cd-skel-title" />
              <Bone className="cd-skel-lede" />
            </header>
            <div className="cd-search">
              <Bone className="cd-skel-input" />
            </div>
          </div>
          <ul className="cd-inbox-rows">
            {Array.from({ length: 4 }, (_, i) => (
              <li key={i}>
                <div className="cd-inbox-row">
                  <Bone className="cd-skel-avatar" />
                  <span className="cd-inbox-row-copy">
                    <Bone className="cd-skel-line cd-skel-wide" />
                    <Bone className="cd-skel-line cd-skel-short" />
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </aside>
        <section className="cd-inbox-thread ax-glass">
          <header className="cd-inbox-thread-head">
            <div className="cd-inbox-thread-who">
              <Bone className="cd-skel-avatar" />
              <div>
                <Bone className="cd-skel-title" />
                <Bone className="cd-skel-line cd-skel-short" />
              </div>
            </div>
            <Bone className="cd-skel-btn" />
          </header>
          <div className="cd-inbox-stream">
            <div className="cd-inbox-msg is-studio">
              <Bone className="cd-skel-avatar cd-skel-avatar-sm" />
              <Bone className="cd-skel-bubble" />
            </div>
            <div className="cd-inbox-msg is-me">
              <Bone className="cd-skel-bubble cd-skel-bubble-me" />
              <Bone className="cd-skel-avatar cd-skel-avatar-sm" />
            </div>
            <div className="cd-inbox-msg is-studio">
              <Bone className="cd-skel-avatar cd-skel-avatar-sm" />
              <Bone className="cd-skel-bubble cd-skel-bubble-short" />
            </div>
          </div>
          <div className="cd-inbox-composer">
            <div className="cd-inbox-box">
              <Bone className="cd-skel-composer-text" />
              <div className="cd-inbox-box-bar">
                <Bone className="cd-skel-circle" />
                <div className="cd-inbox-box-end">
                  <Bone className="cd-skel-circle" />
                  <Bone className="cd-skel-btn cd-skel-send" />
                </div>
              </div>
            </div>
            <p className="cd-inbox-composer-status">&nbsp;</p>
          </div>
        </section>
      </div>
    );
  }

  if (kind === 'overview') {
    return (
      <div className="cd-over cd-skel-page" aria-busy="true" aria-live="polite">
        <p className="sr-only">{label}</p>
        <div className="cd-hero ax-glass cd-skel-hero">
          <Bone className="cd-skel-kicker" />
          <Bone className="cd-skel-hello" />
          <Bone className="cd-skel-line cd-skel-short" />
          <div className="cd-actions">
            <Bone className="cd-skel-btn" />
            <Bone className="cd-skel-btn" />
            <Bone className="cd-skel-btn" />
          </div>
        </div>
        <div className="cd-grid">
          <Card className="cd-ring-card">
            <Bone className="cd-skel-kicker" />
            <Bone className="cd-skel-ring" />
            <Bone className="cd-skel-btn" />
          </Card>
          <Card className="cd-track-card">
            <Bone className="cd-skel-kicker" />
            <Bone className="cd-skel-line cd-skel-wide" />
            <Bone className="cd-skel-track" />
            <Bone className="cd-skel-track" />
            <Bone className="cd-skel-track" />
          </Card>
        </div>
        <Card className="cd-tree-card">
          <Bone className="cd-skel-kicker" />
          <Bone className="cd-skel-line" />
          <Bone className="cd-skel-block" />
        </Card>
      </div>
    );
  }

  if (kind === 'order') {
    return (
      <div className="cd-order cd-skel-page" aria-busy="true" aria-live="polite">
        <p className="sr-only">{label}</p>
        <Head />
        <Card>
          <div className="cd-kv cd-order-meta cd-skel-meta">
            <Bone className="cd-skel-line" />
            <Bone className="cd-skel-line" />
            <Bone className="cd-skel-line" />
          </div>
        </Card>
        <Card>
          <Bone className="cd-skel-kicker" />
          <Bone className="cd-skel-line cd-skel-wide" />
          <Bone className="cd-skel-track" />
        </Card>
        <div className="cd-order-grid">
          {Array.from({ length: 4 }, (_, i) => (
            <Card key={i}>
              <Bone className="cd-skel-kicker" />
              <Bone className="cd-skel-line" />
              <Bone className="cd-skel-lede" />
              <Bone className="cd-skel-btn" />
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (kind === 'packages') {
    return (
      <div className="cd-section cd-skel-page" aria-busy="true" aria-live="polite">
        <p className="sr-only">{label}</p>
        <Head />
        <div className="cd-plans">
          {Array.from({ length: 3 }, (_, i) => (
            <Card key={i} className="cd-plan">
              <Bone className="cd-skel-line cd-skel-wide" />
              <Bone className="cd-skel-lede" />
              <Bone className="cd-skel-line cd-skel-short" />
              <Bone className="cd-skel-block" />
              <Bone className="cd-skel-btn" />
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (kind === 'brief') {
    return (
      <div className="cd-section cd-skel-page" aria-busy="true" aria-live="polite">
        <p className="sr-only">{label}</p>
        <Head />
        <div className="cd-briefs">
          {Array.from({ length: 2 }, (_, i) => (
            <Card key={i} className="cd-brief-item">
              <Bone className="cd-skel-kicker" />
              <Bone className="cd-skel-line cd-skel-wide" />
              <Bone className="cd-skel-lede" />
            </Card>
          ))}
        </div>
        <Card className="cd-form">
          <Bone className="cd-skel-line" />
          <Bone className="cd-skel-input" />
          <Bone className="cd-skel-line" />
          <Bone className="cd-skel-input" />
          <Bone className="cd-skel-line" />
          <Bone className="cd-skel-block" />
          <Bone className="cd-skel-btn" />
        </Card>
      </div>
    );
  }

  if (kind === 'files') {
    return (
      <div className="cd-files cd-skel-page" aria-busy="true" aria-live="polite">
        <p className="sr-only">{label}</p>
        <Head />
        <div className="cd-live ax-glass">
          <Bone className="cd-skel-dot" />
          <div className="cd-live-copy">
            <Bone className="cd-skel-kicker" />
            <Bone className="cd-skel-line cd-skel-wide" />
          </div>
        </div>
        <div className="cd-files-work">
          <Card className="cd-files-tree">
            <Bone className="cd-skel-block cd-skel-tall" />
          </Card>
          <Card className="cd-files-preview">
            <Bone className="cd-skel-kicker" />
            <Bone className="cd-skel-lede" />
            <Bone className="cd-skel-block" />
          </Card>
        </div>
      </div>
    );
  }

  if (kind === 'profile') {
    return (
      <div className="cd-profile cd-skel-page" aria-busy="true" aria-live="polite">
        <p className="sr-only">{label}</p>
        <Head />
        <Card className="cd-form cd-form-wide">
          <div className="cd-avatar-edit">
            <Bone className="cd-skel-avatar cd-skel-avatar-lg" />
            <div className="cd-avatar-edit-copy">
              <Bone className="cd-skel-kicker" />
              <Bone className="cd-skel-line cd-skel-wide" />
              <Bone className="cd-skel-btn" />
            </div>
          </div>
        </Card>
        {Array.from({ length: 3 }, (_, i) => (
          <Card key={i} className="cd-form cd-form-wide">
            <Bone className="cd-skel-kicker" />
            <Bone className="cd-skel-input" />
            <Bone className="cd-skel-input" />
            <Bone className="cd-skel-btn" />
          </Card>
        ))}
      </div>
    );
  }

  if (kind === 'meetings') {
    return (
      <div className="cd-section cd-skel-page" aria-busy="true" aria-live="polite">
        <p className="sr-only">{label}</p>
        <Head />
        <ul className="cd-order-list cd-skel-order-list">
          {Array.from({ length: 3 }, (_, i) => (
            <li key={i}>
              <div className="cd-order-row ax-glass">
                <Bone className="cd-skel-avatar" />
                <span className="cd-order-row-main">
                  <Bone className="cd-skel-line cd-skel-wide" />
                  <Bone className="cd-skel-line cd-skel-short" />
                </span>
                <Bone className="cd-skel-btn" />
              </div>
            </li>
          ))}
        </ul>
      </div>
    );
  }

  if (kind === 'orders' || kind === 'invoices' || kind === 'list') {
    return (
      <div className="cd-orders cd-skel-page" aria-busy="true" aria-live="polite">
        <p className="sr-only">{label}</p>
        <Head />
        {kind === 'orders' ? (
          <div className="cd-toolbar">
            <Bone className="cd-skel-kicker" />
            <Bone className="cd-skel-btn" />
          </div>
        ) : null}
        <OrderRowBones rows={4} />
      </div>
    );
  }

  return null;
};

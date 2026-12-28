'use client';

import React, { useState } from 'react';

const FALLBACK_USER = 'ahsxn3d';
const FALLBACK_DOMAIN = 'gmail.com';

function splitEmail(email?: string | null) {
  const raw = (email || '').trim();
  const at = raw.indexOf('@');
  if (at > 0 && at < raw.length - 1) {
    return { user: raw.slice(0, at), domain: raw.slice(at + 1) };
  }
  return { user: FALLBACK_USER, domain: FALLBACK_DOMAIN };
}

/** Assemble mailto: on the client so the raw address is not sitting in static HTML. */
export const MailLink: React.FC<{
  email?: string | null;
  className?: string;
  children?: React.ReactNode;
  showAddress?: boolean;
  subject?: string;
  tabIndex?: number;
  'aria-label'?: string;
}> = ({ email, className, children, showAddress = false, subject, tabIndex, 'aria-label': ariaLabel }) => {
  const { user, domain } = splitEmail(email);
  const [href, setHref] = useState<string | undefined>(undefined);
  const mailto = () => `mailto:${user}@${domain}${subject ? `?subject=${encodeURIComponent(subject)}` : ''}`;
  const reveal = () => setHref(mailto());

  return (
    <a
      href={href || '#email'}
      className={className}
      aria-label={ariaLabel}
      tabIndex={tabIndex}
      onMouseEnter={reveal}
      onFocus={reveal}
      onClick={(e) => {
        if (!href) {
          e.preventDefault();
          window.location.href = mailto();
        }
      }}
    >
      {children ?? (showAddress ? (
        <span>
          {user}
          <span aria-hidden="true"> [at] </span>
          {domain.replace('.', ' [dot] ')}
        </span>
      ) : (
        'Email'
      ))}
    </a>
  );
};

export function mailParts(email?: string | null) {
  return splitEmail(email);
}

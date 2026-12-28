'use client';

/**
 * Letter-roll hover — same motion as the header nav.
 * Duplicate faces, rotateX per glyph. Own code.
 */
import React, { useEffect, useRef } from 'react';
import { loadGsap } from './gsap';

type Props = {
  text: string;
  className?: string;
};

export const RollLabel: React.FC<Props> = ({ text, className = '' }) => {
  const rootRef = useRef<HTMLSpanElement>(null);
  const chars = Array.from(text);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const units = Array.from(root.querySelectorAll<HTMLElement>('.ah-roll-unit'));
    let live = true;
    let gsapMod: Awaited<ReturnType<typeof loadGsap>> | null = null;

    const enter = () => {
      if (reduced || !gsapMod) return;
      const { gsap } = gsapMod;
      units.forEach((u, i) => {
        const faces = u.querySelector('.ah-roll-faces');
        if (!faces) return;
        gsap.killTweensOf(faces);
        gsap.to(faces, {
          rotateX: -90,
          duration: 0.34,
          ease: 'power3.out',
          delay: i * 0.018,
          overwrite: 'auto',
        });
      });
    };
    const leave = () => {
      if (reduced || !gsapMod) return;
      const { gsap } = gsapMod;
      units.forEach((u, i) => {
        const faces = u.querySelector('.ah-roll-faces');
        if (!faces) return;
        gsap.killTweensOf(faces);
        gsap.to(faces, {
          rotateX: 0,
          duration: 0.3,
          ease: 'power3.out',
          delay: (units.length - 1 - i) * 0.014,
          overwrite: 'auto',
        });
      });
    };

    loadGsap().then((m) => {
      if (!live) return;
      gsapMod = m;
    });

    const btn = root.closest('button, a');
    const target = btn || root;
    target.addEventListener('pointerenter', enter);
    target.addEventListener('pointerleave', leave);
    target.addEventListener('focus', enter);
    target.addEventListener('blur', leave);
    return () => {
      live = false;
      target.removeEventListener('pointerenter', enter);
      target.removeEventListener('pointerleave', leave);
      target.removeEventListener('focus', enter);
      target.removeEventListener('blur', leave);
    };
  }, [text]);

  return (
    <span className={`ah-roll ${className}`} ref={rootRef} aria-hidden="true">
      {chars.map((ch, i) => (
        <span className="ah-roll-unit" key={`${ch}-${i}`}>
          <span className="ah-roll-faces">
            <span className="ah-roll-face ah-roll-face--a">{ch === ' ' ? '\u00a0' : ch}</span>
            <span className="ah-roll-face ah-roll-face--b" aria-hidden="true" data-ch={ch === ' ' ? '\u00a0' : ch} />
          </span>
        </span>
      ))}
    </span>
  );
};

type RollBtnProps = {
  label: string;
  className?: string;
  href?: string;
  onClick?: React.MouseEventHandler<HTMLElement>;
  id?: string;
  type?: 'button' | 'submit' | 'reset';
};

/** Button/link with letter-roll overlay (matches header). */
export const RollButton: React.FC<RollBtnProps> = ({
  label,
  className = '',
  href,
  onClick,
  id,
  type = 'button',
}) => {
  const inner = (
    <>
      <span className="ah-roll-sr">{label}</span>
      <RollLabel text={label} />
    </>
  );
  if (href) {
    return (
      <a href={href} id={id} className={`ah-roll-btn ${className}`} onClick={onClick as React.MouseEventHandler<HTMLAnchorElement>}>
        {inner}
      </a>
    );
  }
  return (
    <button type={type} id={id} className={`ah-roll-btn ${className}`} onClick={onClick as React.MouseEventHandler<HTMLButtonElement>}>
      {inner}
    </button>
  );
};

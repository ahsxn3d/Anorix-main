'use client';

/**
 * Live device preview for project detail.
 * Desktop browser chrome + mobile phone frame (CSS, not Vault phone-scroll).
 * Subtle scroll tilt, no pin. Iframe lazy + sandbox; image fallback if blocked.
 */
import Image from 'next/image';
import React, { useEffect, useRef, useState } from 'react';
import { loadGsap, whenSettled } from './gsap';
import './device-preview.css';

type Props = {
  url?: string | null;
  fallbackSrc: string;
  title: string;
};

export const DevicePreview: React.FC<Props> = ({ url, fallbackSrc, title }) => {
  const live = (url || '').trim();
  const hasUrl = Boolean(live) && live !== '#';
  const [mode, setMode] = useState<'desktop' | 'mobile'>('desktop');
  const [blocked, setBlocked] = useState(!hasUrl);
  const stage = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!hasUrl) return;
    setBlocked(false);
    const t = window.setTimeout(() => {
      // if iframe never fires load in time, treat as blocked/framed-out
      setBlocked((b) => b);
    }, 4500);
    return () => window.clearTimeout(t);
  }, [hasUrl, live]);

  useEffect(() => {
    const el = frame.current;
    const root = stage.current;
    if (!el || !root) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let killed = false;
    let st: { kill: () => void } | null = null;
    whenSettled(400).then(loadGsap).then(({ gsap, ScrollTrigger }) => {
      if (killed) return;
      st = ScrollTrigger.create({
        trigger: root,
        start: 'top bottom',
        end: 'bottom top',
        scrub: 0.4,
        onUpdate: (self) => {
          const p = self.progress - 0.5;
          gsap.set(el, {
            rotateY: p * -8,
            rotateX: p * 4,
            y: p * -12,
            transformPerspective: 900,
          });
        },
      });
    });
    return () => {
      killed = true;
      st?.kill();
    };
  }, []);

  useEffect(() => {
    const el = frame.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      el.dataset.mode = mode;
      return;
    }
    loadGsap().then(({ gsap }) => {
      gsap.to(el, {
        width: mode === 'mobile' ? 280 : '100%',
        borderRadius: mode === 'mobile' ? 36 : 12,
        duration: 0.55,
        ease: 'power3.inOut',
      });
      el.dataset.mode = mode;
    });
  }, [mode]);

  const onIframeLoad = (e: React.SyntheticEvent<HTMLIFrameElement>) => {
    // opaque cross-origin: can't read body; treat load as success
    try {
      const doc = e.currentTarget.contentDocument;
      if (doc && doc.location.href === 'about:blank') setBlocked(true);
      else setBlocked(false);
    } catch {
      setBlocked(false);
    }
  };

  const onIframeError = () => setBlocked(true);

  return (
    <div ref={stage} className="ah-devprev">
      <div className="ah-devprev-toggle" role="tablist" aria-label="Preview size">
        <button type="button" role="tab" aria-selected={mode === 'desktop'} className={mode === 'desktop' ? 'is-on' : ''} onClick={() => setMode('desktop')}>Desktop</button>
        <button type="button" role="tab" aria-selected={mode === 'mobile'} className={mode === 'mobile' ? 'is-on' : ''} onClick={() => setMode('mobile')}>Mobile</button>
      </div>

      <div ref={frame} className={`ah-devprev-frame is-${mode}`} data-mode={mode}>
        {mode === 'desktop' ? (
          <div className="ah-devprev-chrome" aria-hidden="true">
            <i /><i /><i />
            <span>{hasUrl ? live.replace(/^https?:\/\//, '') : title}</span>
          </div>
        ) : (
          <div className="ah-devprev-notch" aria-hidden="true" />
        )}

        <div className="ah-devprev-screen">
          {hasUrl && !blocked ? (
            <iframe
              key={`${live}-${mode}`}
              title={`${title} live preview`}
              src={live}
              loading="lazy"
              sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
              referrerPolicy="no-referrer"
              onLoad={onIframeLoad}
              onError={onIframeError}
            />
          ) : (
            <div className="ah-devprev-fallback">
              <Image src={fallbackSrc} alt={title} width={1200} height={800} sizes="(max-width: 900px) 100vw, 70vw" />
              {hasUrl ? (
                <a className="ah-btn ah-btn-primary ah-btn-sm" href={live} target="_blank" rel="noreferrer">
                  <span>Open live</span>
                </a>
              ) : null}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DevicePreview;

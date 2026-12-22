'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { softNavigate } from './navigate';
import './context-menu.css';

interface CtxState {
  open: boolean;
  x: number;
  y: number;
  selectedText: string;
  linkHref: string | null;
  editableEl: HTMLInputElement | HTMLTextAreaElement | null;
}

const INITIAL: CtxState = {
  open: false,
  x: 0,
  y: 0,
  selectedText: '',
  linkHref: null,
  editableEl: null,
};

export const ContextMenu: React.FC = () => {
  const router = useRouter();
  const [ctx, setCtx] = useState<CtxState>(INITIAL);
  const [toast, setToast] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const close = useCallback(() => setCtx((s) => (s.open ? { ...s, open: false } : s)), []);

  const flash = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast(null);
      close();
    }, 650);
  }, [close]);

  useEffect(() => {
    const onContext = (e: MouseEvent) => {
      e.preventDefault();
      const target = e.target as HTMLElement | null;
      const anchor = target?.closest?.('a[href]') as HTMLAnchorElement | null;
      const editable = target?.closest?.('input, textarea') as HTMLInputElement | HTMLTextAreaElement | null;

      let selectedText = '';
      if (editable && editable.selectionStart !== null && editable.selectionEnd !== null) {
        selectedText = editable.value.slice(editable.selectionStart, editable.selectionEnd).trim();
      } else {
        selectedText = (window.getSelection()?.toString() || '').trim();
      }

      const menuW = 248;
      const menuH = anchor ? 420 : 350;
      const x = Math.max(12, Math.min(e.clientX, window.innerWidth - menuW - 12));
      const y = Math.max(12, Math.min(e.clientY, window.innerHeight - menuH - 12));

      setToast(null);
      setCtx({
        open: true,
        x,
        y,
        selectedText,
        linkHref: anchor?.href || null,
        editableEl: editable,
      });
    };

    const onClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) close();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
    };
    const onScroll = () => close();

    window.addEventListener('contextmenu', onContext);
    window.addEventListener('mousedown', onClickOutside);
    window.addEventListener('keydown', onKey);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('contextmenu', onContext);
      window.removeEventListener('mousedown', onClickOutside);
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('scroll', onScroll);
    };
  }, [close]);

  // Re-clamp menu vertically once mounted so it never overflows the viewport
  useEffect(() => {
    if (!ctx.open || !menuRef.current) return;
    const rect = menuRef.current.getBoundingClientRect();
    let nx = ctx.x;
    let ny = ctx.y;
    if (rect.right > window.innerWidth - 10) nx = Math.max(10, window.innerWidth - rect.width - 10);
    if (rect.bottom > window.innerHeight - 10) ny = Math.max(10, window.innerHeight - rect.height - 10);
    if (nx !== ctx.x || ny !== ctx.y) setCtx((s) => ({ ...s, x: nx, y: ny }));
  }, [ctx.open, ctx.x, ctx.y]);

  const doCopy = async () => {
    if (!ctx.selectedText) return;
    try {
      await navigator.clipboard.writeText(ctx.selectedText);
      flash('Copied');
    } catch {
      close();
    }
  };

  const doPaste = async () => {
    const el = ctx.editableEl;
    if (!el) return;
    try {
      const text = await navigator.clipboard.readText();
      el.focus();
      const start = el.selectionStart ?? el.value.length;
      const end = el.selectionEnd ?? el.value.length;
      const next = el.value.slice(0, start) + text + el.value.slice(end);
      const proto = el.tagName === 'TEXTAREA' ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
      const setter = Object.getOwnPropertyDescriptor(proto, 'value')?.set;
      if (setter) setter.call(el, next);
      else el.value = next;
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.setSelectionRange(start + text.length, start + text.length);
      flash('Pasted');
    } catch {
      close();
    }
  };

  const doSelectAll = () => {
    if (ctx.editableEl) {
      ctx.editableEl.focus();
      ctx.editableEl.select();
    } else {
      const sel = window.getSelection();
      if (sel) {
        const range = document.createRange();
        range.selectNodeContents(document.body);
        sel.removeAllRanges();
        sel.addRange(range);
      }
    }
    close();
  };

  const doCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      flash('Page URL copied');
    } catch {
      close();
    }
  };

  const doCopyLink = async () => {
    if (!ctx.linkHref) return;
    try {
      await navigator.clipboard.writeText(ctx.linkHref);
      flash('Link address copied');
    } catch {
      close();
    }
  };

  const go = (href: string) => {
    close();
    softNavigate(href, (h) => router.push(h));
  };

  if (!ctx.open) return null;

  return (
    <div
      ref={menuRef}
      className="ah-ctx-menu"
      style={{ left: `${ctx.x}px`, top: `${ctx.y}px` }}
      role="menu"
      aria-label="Context menu"
    >
      <div className="ah-ctx-header">
        <span>ANORIX</span>
        {toast ? <span className="ah-ctx-toast">{toast}</span> : <span className="ah-ctx-badge">Studio</span>}
      </div>

      {/* Browser-style Navigation */}
      <div className="ah-ctx-group">
        <button type="button" className="ah-ctx-item" role="menuitem" onClick={() => { close(); window.history.back(); }}>
          <span>Back</span>
          <span className="ah-ctx-key">Alt+←</span>
        </button>
        <button type="button" className="ah-ctx-item" role="menuitem" onClick={() => { close(); window.history.forward(); }}>
          <span>Forward</span>
          <span className="ah-ctx-key">Alt+→</span>
        </button>
        <button type="button" className="ah-ctx-item" role="menuitem" onClick={() => { close(); window.location.reload(); }}>
          <span>Reload</span>
          <span className="ah-ctx-key">Ctrl+R</span>
        </button>
      </div>

      <div className="ah-ctx-divider" />

      {/* Link Actions (context-aware) */}
      {ctx.linkHref ? (
        <>
          <div className="ah-ctx-group">
            <button
              type="button"
              className="ah-ctx-item"
              role="menuitem"
              onClick={() => { window.open(ctx.linkHref!, '_blank', 'noopener,noreferrer'); close(); }}
            >
              <span>Open link in new tab</span>
              <span className="ah-ctx-key">↗</span>
            </button>
            <button type="button" className="ah-ctx-item" role="menuitem" onClick={doCopyLink}>
              <span>Copy link address</span>
              <span className="ah-ctx-key">URL</span>
            </button>
          </div>
          <div className="ah-ctx-divider" />
        </>
      ) : null}

      {/* Clipboard & Selection */}
      <div className="ah-ctx-group">
        <button type="button" className="ah-ctx-item" role="menuitem" disabled={!ctx.selectedText} onClick={doCopy}>
          <span>Copy</span>
          <span className="ah-ctx-key">Ctrl+C</span>
        </button>
        {ctx.editableEl ? (
          <button type="button" className="ah-ctx-item" role="menuitem" onClick={doPaste}>
            <span>Paste</span>
            <span className="ah-ctx-key">Ctrl+V</span>
          </button>
        ) : null}
        <button type="button" className="ah-ctx-item" role="menuitem" onClick={doSelectAll}>
          <span>Select all</span>
          <span className="ah-ctx-key">Ctrl+A</span>
        </button>
      </div>

      <div className="ah-ctx-divider" />

      {/* Page Actions */}
      <div className="ah-ctx-group">
        <button type="button" className="ah-ctx-item" role="menuitem" onClick={doCopyUrl}>
          <span>Copy page URL</span>
          <span className="ah-ctx-key">⌘L</span>
        </button>
        <button type="button" className="ah-ctx-item" role="menuitem" onClick={() => { close(); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>
          <span>Scroll to top</span>
          <span className="ah-ctx-key">↑</span>
        </button>
      </div>

      <div className="ah-ctx-divider" />

      {/* Quick site navigation */}
      <div className="ah-ctx-quick">
        <Link href="/" onClick={(e) => { e.preventDefault(); go('/'); }}>Home</Link>
        <Link href="/deployments" onClick={(e) => { e.preventDefault(); go('/deployments'); }}>Work</Link>
        <Link href="/pricing" onClick={(e) => { e.preventDefault(); go('/pricing'); }}>Pricing</Link>
        <Link href="/contact" onClick={(e) => { e.preventDefault(); go('/contact'); }}>Contact</Link>
      </div>
    </div>
  );
};

export default ContextMenu;

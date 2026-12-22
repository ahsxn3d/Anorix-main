"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

/**
 * Drop-in tick rail for the Anorix client inbox thread. v2: slim hover-reveal,
 * dock-style mountain, and a message + reply card. v3: uniform centred tick gap.
 * v4: uniform ticks with subtle tints, whole-rail zoom on hover. v5: blue glow on the
 * hovered peak, tiny offer/booking markers at the inner tip, card = kind / message / reply / tags.
 *
 * Later wiring on home-v6-restore (do not copy this in until Ahsan says go):
 *   src/components/account/InboxView.tsx
 *   src/components/account/InboxView.css
 *
 * Mount inside `.cd-inbox-thread` (position: relative). Pass a ref to the
 * actual scroller, `.cd-inbox-stream` — not window. Keep the composer pinned.
 * Hide the stream scrollbar. Build `items` from `selected.items`.
 *
 * v2:
 *   - Slim short ticks stay faint; hover (or a light scroll) reveals them.
 *   - Hover stretches a mountain of neighbours via scaleX, spring-lerped, no layout shift.
 *   - One frosted card shows the message and the reply that followed.
 *   - Active tick = item whose centre is closest to the pane centre (coral).
 *   - Offers and meetings keep their markers. Buttons do not move on hover.
 *   - Mobile: right-edge scrubber; drag shows the mountain and the card.
 *   - prefers-reduced-motion skips the mountain and the lerp.
 */

export type ThreadRailKind = "client" | "studio" | "offer" | "meeting" | "event";

export type ThreadRailItem = {
  id: string;
  label: string;
  sender: string;
  time: string;
  kind: ThreadRailKind;
  /** v5: top line of the hover card for events, from the item's own kicker (Brief received, File, Pinned estimate). */
  about?: string;
  /** v5: bottom tag chips, from the item's real kind and status (e.g. Offer, Price (sample), Pending). */
  tags?: { text: string; key: string }[];
};

type Props = {
  items: ThreadRailItem[];
  scrollContainerRef: React.RefObject<HTMLElement | null>;
};

const IDLE_MS = 1200;
const SIGMA = 1.55;
const PEAK = 3.4;
const LERP = 18;
function prefersReducedMotion() {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function isMobile() {
  return typeof window !== "undefined" && window.matchMedia("(max-width: 767px)").matches;
}

function closestToCentre(container: HTMLElement, ids: string[]) {
  const root = container.getBoundingClientRect();
  const mid = root.top + root.height / 2;
  let best: string | null = null;
  let bestDist = Infinity;
  for (const id of ids) {
    const el = container.querySelector<HTMLElement>(`#${CSS.escape(id)}`) || document.getElementById(id);
    if (!el) continue;
    const r = el.getBoundingClientRect();
    const dist = Math.abs(r.top + r.height / 2 - mid);
    if (dist < bestDist) {
      bestDist = dist;
      best = id;
    }
  }
  return best;
}

function falloff(distTicks: number) {
  return Math.exp(-0.5 * (distTicks / SIGMA) ** 2);
}

export function ThreadRail({ items, scrollContainerRef }: Props) {
  const [activeId, setActiveId] = useState(items[0]?.id ?? "");
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const [hot, setHot] = useState(false);
  const [hintOn, setHintOn] = useState(false);
  const hoveredRef = useRef<string | null>(null);
  const jumpRef = useRef<(id: string) => void>(() => {});
  const hintRef = useRef<HTMLDivElement | null>(null);
  const suppressClickRef = useRef(false);
  const railRef = useRef<HTMLElement | null>(null);
  const cardRef = useRef<HTMLDivElement | null>(null);
  const tickEls = useRef<(HTMLButtonElement | null)[]>([]);
  const scalesRef = useRef<number[]>(items.map(() => 1));
  const targetsRef = useRef<number[]>(items.map(() => 1));
  const hoverYRef = useRef<number | null>(null);
  const rafRef = useRef(0);
  const lastTsRef = useRef(0);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    scalesRef.current = items.map((_, i) => scalesRef.current[i] ?? 1);
    targetsRef.current = items.map(() => 1);
    tickEls.current = tickEls.current.slice(0, items.length);
  }, [items]);

  // v6: no timed / scroll reveal — the rail shows only while hot (hover, focus or touch).
  const stay = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
  }, []);

  const syncActive = useCallback(() => {
    const root = scrollContainerRef.current;
    if (!root) return;
    const next = closestToCentre(root, items.map((i) => i.id));
    if (next) setActiveId(next);
  }, [items, scrollContainerRef]);

  const applyScales = useCallback(() => {
    scalesRef.current.forEach((mx, i) => {
      const el = tickEls.current[i];
      if (!el) return;
      el.style.setProperty("--tr-mx", mx.toFixed(3));
      el.style.setProperty("--tr-ms", (1 + (mx - 1) * 0.4).toFixed(3));
    });
  }, []);

  const setTargetsFromY = useCallback((y: number | null) => {
    const n = items.length;
    const targets = targetsRef.current;
    if (y == null || prefersReducedMotion()) {
      for (let i = 0; i < n; i++) targets[i] = 1;
      return;
    }
    const centres: number[] = [];
    let spacing = 19;
    for (let i = 0; i < n; i++) {
      const r = tickEls.current[i]?.getBoundingClientRect();
      centres[i] = r ? r.top + r.height / 2 : y;
    }
    if (n > 1) spacing = Math.max(8, Math.abs(centres[1] - centres[0]));
    for (let i = 0; i < n; i++) {
      targets[i] = 1 + (PEAK - 1) * falloff((centres[i] - y) / spacing);
    }
  }, [items.length]);

  const kick = useCallback(() => {
    const loop = (ts: number) => {
      const last = lastTsRef.current || ts;
      const dt = Math.min(0.05, (ts - last) / 1000);
      lastTsRef.current = ts;
      setTargetsFromY(hoverYRef.current);
      const scales = scalesRef.current;
      const targets = targetsRef.current;
      const k = 1 - Math.exp(-LERP * dt);
      let moving = false;
      for (let i = 0; i < scales.length; i++) {
        const next = scales[i] + (targets[i] - scales[i]) * k;
        if (Math.abs(next - targets[i]) > 0.002) moving = true;
        scales[i] = Math.abs(next - targets[i]) < 0.002 ? targets[i] : next;
      }
      applyScales();
      if (moving || hoverYRef.current != null) {
        rafRef.current = requestAnimationFrame(loop);
      } else {
        rafRef.current = 0;
        lastTsRef.current = 0;
      }
    };
    if (rafRef.current) return;
    rafRef.current = requestAnimationFrame(loop);
  }, [applyScales, setTargetsFromY]);

  const nearestId = useCallback((y: number) => {
    let best: string | null = null;
    let bestDist = Infinity;
    tickEls.current.forEach((el, i) => {
      if (!el) return;
      const r = el.getBoundingClientRect();
      const dist = Math.abs(r.top + r.height / 2 - y);
      if (dist < bestDist) {
        bestDist = dist;
        best = items[i]?.id ?? null;
      }
    });
    return best;
  }, [items]);

  const onPointerY = useCallback((y: number | null) => {
    hoverYRef.current = y;
    setHoveredId(y == null ? null : nearestId(y));
    kick();
  }, [kick, nearestId]);

  /* v3 tick spacing: one uniform gap, group centred on the rail.
     Comfortable gap 12px while the group fits; shrinks evenly to fit the rail;
     never below 4px. Only if 4px still cannot fit do the slots shrink, all equally. */
  useLayoutEffect(() => {
    const rail = railRef.current;
    if (!rail) return;
    const GAP_COMFORT = 12;
    const GAP_MIN = 4;
    const layout = () => {
      const cs = getComputedStyle(rail);
      const pad = (parseFloat(cs.paddingTop) || 0) + (parseFloat(cs.paddingBottom) || 0);
      const avail = rail.clientHeight - pad;
      const n = items.length;
      rail.style.removeProperty("--tr-slot");
      const first = tickEls.current.find(Boolean);
      const baseSlot = first ? first.offsetHeight : 12;
      let gap = GAP_COMFORT;
      if (n > 1) {
        const comfortTotal = n * baseSlot + (n - 1) * GAP_COMFORT;
        const minGapTotal = n * baseSlot + (n - 1) * GAP_MIN;
        if (comfortTotal <= avail) {
          gap = GAP_COMFORT;
        } else if (minGapTotal <= avail) {
          gap = (avail - n * baseSlot) / (n - 1);
        } else {
          gap = GAP_MIN;
          const slot = Math.max(2, (avail - (n - 1) * GAP_MIN) / n);
          rail.style.setProperty("--tr-slot", `${slot.toFixed(2)}px`);
        }
      }
      rail.style.setProperty("--tr-gap", `${gap.toFixed(2)}px`);
    };
    layout();
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(layout) : null;
    ro?.observe(rail);
    window.addEventListener("resize", layout);
    return () => {
      ro?.disconnect();
      window.removeEventListener("resize", layout);
    };
  }, [items]);

  useLayoutEffect(() => {
    const card = cardRef.current;
    const rail = railRef.current;
    if (!card || !rail) return;
    if (!hoveredId) {
      card.hidden = true;
      return;
    }
    const idx = items.findIndex((it) => it.id === hoveredId);
    const tick = tickEls.current[idx];
    if (!tick) {
      card.hidden = true;
      return;
    }
    const railBox = rail.getBoundingClientRect();
    const tickBox = tick.getBoundingClientRect();
    card.hidden = false;
    /* v6: card is portalled to <body> with position:fixed (escapes the glass backdrop root). */
    const ch = card.offsetHeight || 80;
    const mid = tickBox.top + tickBox.height / 2;
    const top = Math.min(Math.max(railBox.top + ch / 2 + 4, mid), railBox.bottom - ch / 2 - 4);
    card.style.top = `${top}px`;
    const cw = card.offsetWidth || 200;
    if (window.matchMedia("(max-width: 760px)").matches) {
      card.style.left = `${railBox.left - 8 - cw}px`;
    } else {
      card.style.left = `${railBox.right - 8}px`;
    }
  }, [hoveredId, items]);

  useEffect(() => {
    const root = scrollContainerRef.current;
    if (!root) return;
    const onScroll = () => {
      // v6: no scroll-reveal; the rail only shows on hover / touch.
      syncActive();
    };
    root.addEventListener("scroll", onScroll, { passive: true });
    syncActive();
    return () => {
      root.removeEventListener("scroll", onScroll);
      if (timerRef.current) clearTimeout(timerRef.current);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [scrollContainerRef, syncActive]);

  const jumpTo = (id: string) => {
    const root = scrollContainerRef.current;
    const el = (root && root.querySelector<HTMLElement>(`#${CSS.escape(id)}`)) || document.getElementById(id);
    el?.scrollIntoView({
      behavior: prefersReducedMotion() ? "auto" : "smooth",
      block: "center",
    });
    setActiveId(id);
  };

  const hovered = items.find((it) => it.id === hoveredId) ?? null;
  hoveredRef.current = hoveredId;
  jumpRef.current = jumpTo;
  const hoverIdx = hovered ? items.findIndex((it) => it.id === hovered.id) : -1;
  const reply = hoverIdx >= 0 && hoverIdx < items.length - 1 ? items[hoverIdx + 1] : null;

  /* v6.2 mobile gesture (touch only), mirroring rail.js:
     hold ~250ms in the right-edge zone -> rail + card fade in (quick swipes / normal scrolls are not hijacked;
     a vertical move before the hold is forwarded to the thread scroller);
     while holding, slide up/down to scrub; swipe left (>40px or quick left flick) commits — smooth scroll to
     that message, it becomes the coral current, rail fades out; release without a left swipe cancels.
     navigator.vibrate(8) on crossing to a new tick; first-time "swipe left to jump" hint (localStorage). */
  useEffect(() => {
    const rail = railRef.current;
    if (!rail) return;
    const HOLD_MS = 250;
    const HOLD_SLOP = 10;
    const SWIPE_LEFT = 40;
    const FLICK_VX = -0.45;
    const FLICK_MIN = 18;
    // v6.2: quickest leftward speed between consecutive touchmove samples in the last ~150ms.
    // The hold start and vertical scrubbing never count: the gap before the gesture became a
    // scrub is skipped, so a fast left flick commits even after a slow hold or up/down scrub.
    function flickVelocity(samples: { x: number; t: number }[], since?: number) {
      if (!samples || samples.length < 2) return 0;
      const last = samples[samples.length - 1];
      let best = 0;
      for (let i = 1; i < samples.length; i++) {
        const a = samples[i - 1];
        const b = samples[i];
        if (last.t - b.t > 150) continue;
        if (since != null && a.t < since) continue;
        const v = (b.x - a.x) / Math.max(1, b.t - a.t);
        if (v < best) best = v;
      }
      return best;
    }

    const HINT_KEY = "anorix-rail-swipe-hint-seen";
    type G = {
      x0: number; y0: number; x: number; y: number;
      phase: "pending" | "scrub" | "scroll" | "ignored";
      holdTimer: ReturnType<typeof setTimeout> | 0; scrubT?: number;
      scrollTop: number; lastTick: string | null; lastScrollY: number;
      samples: { x: number; t: number }[];
    };
    let g: G | null = null;

    const buzz = () => {
      try {
        if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") navigator.vibrate(8);
      } catch (_) { /* unsupported */ }
    };
    const hintSeen = () => {
      try { return localStorage.getItem(HINT_KEY) === "1"; } catch (_) { return true; }
    };
    const markHintSeen = () => {
      try { localStorage.setItem(HINT_KEY, "1"); } catch (_) { /* private mode */ }
    };
    const placeHint = () => {
      const hint = hintRef.current;
      const card = cardRef.current;
      if (!hint || !card || hint.hidden) return;
      const cb = card.getBoundingClientRect();
      const hw = hint.offsetWidth || 120;
      const hh = hint.offsetHeight || 24;
      // v6.2: the hint sits just below the card (above the composer). If the card is long and there
      // is no room below, it tucks just inside the card's bottom-right corner (over the card's own
      // Glass), so it never lands on the thread header or the messages above the card.
      const comp = document.querySelector(".cd-inbox-composer");
      const limit = Math.min(window.innerHeight - 8, comp ? comp.getBoundingClientRect().top - 4 : Infinity);
      // bottom of the card's last visible section (tags / reply / message)
      let lastContentBottom = cb.top;
      for (const sel of [".tr-card-head", ".tr-card-msg", ".tr-card-reply", ".tr-card-tags"]) {
      const el = card.querySelector(sel);
      if (el && !(el as HTMLElement).hidden) lastContentBottom = Math.max(lastContentBottom, el.getBoundingClientRect().bottom);
      }
      let top = cb.bottom + 6;
      if (top + hh > limit) top = lastContentBottom + 4;
      hint.style.top = `${Math.max(8, top)}px`;
      // right-aligned to the card, but kept left of the thread avatars (which sit at the stream's right edge)
      const avatars = [...document.querySelectorAll("#inbox-stream .cd-inbox-av")].filter((a) => {
      const r = a.getBoundingClientRect();
      return r.height > 0 && r.bottom > top - 4 && r.top < top + hh + 4;
      });
      let rightLimit = cb.right;
      for (const a of avatars) rightLimit = Math.min(rightLimit, a.getBoundingClientRect().left - 6);
      hint.style.left = `${Math.max(8, rightLimit - hw)}px`;
    };
    const showHint = () => {
      if (hintSeen()) return;
      setHintOn(true);
      requestAnimationFrame(placeHint);
    };
    const hideHint = () => setHintOn(false);
    const lockStream = (on: boolean) => {
      const root = scrollContainerRef.current;
      if (root) root.style.overflowY = on ? "hidden" : "";
    };
    const scrubTo = (y: number) => {
      const id = nearestId(y);
      if (g && id && id !== g.lastTick) {
        if (g.lastTick) buzz();
        g.lastTick = id;
      }
      onPointerY(y);
      requestAnimationFrame(placeHint);
    };
    const endScrub = (commit: boolean) => {
      const id = hoveredRef.current;
      const saved = g ? g.scrollTop : null;
      g = null;
      setHot(false);
      onPointerY(null);
      lockStream(false);
      hideHint();
      const root = scrollContainerRef.current;
      if (commit && id) {
        jumpRef.current(id);
      } else if (saved != null && root && Math.abs(root.scrollTop - saved) > 0.5) {
        root.scrollTop = saved;
      }
      suppressClickRef.current = true;
      setTimeout(() => { suppressClickRef.current = false; }, 400);
    };

    const onStart = (e: TouchEvent) => {
      const t = e.touches[0];
      if (!t || !isMobile() || e.touches.length > 1) return;
      if (g && g.holdTimer) clearTimeout(g.holdTimer);
      const root = scrollContainerRef.current;
      const now = performance.now();
      const me: G = {
        x0: t.clientX, y0: t.clientY, x: t.clientX, y: t.clientY,
        phase: "pending", holdTimer: 0, scrollTop: root ? root.scrollTop : 0,
        lastTick: null, lastScrollY: t.clientY, samples: [{ x: t.clientX, t: now }],
      };
      g = me;
      me.holdTimer = setTimeout(() => {
        if (g !== me || g.phase !== "pending") return;
        g.phase = "scrub";
        g.scrubT = performance.now();
        g.scrollTop = root ? root.scrollTop : 0;
        lockStream(true);
        setHot(true);
        scrubTo(g.y);
        showHint();
      }, HOLD_MS);
    };
    const onMove = (e: TouchEvent) => {
      const t = e.touches[0];
      if (!t || !g) return;
      const now = performance.now();
      g.x = t.clientX;
      g.y = t.clientY;
      g.samples.push({ x: t.clientX, t: now });
      while (g.samples.length > 2 && now - g.samples[0].t > 120) g.samples.shift();
      const root = scrollContainerRef.current;
      if (g.phase === "pending") {
        const moved = Math.hypot(g.x - g.x0, g.y - g.y0);
        if (moved > HOLD_SLOP) {
          clearTimeout(g.holdTimer);
          g.phase = Math.abs(g.y - g.y0) >= Math.abs(g.x - g.x0) ? "scroll" : "ignored";
          g.lastScrollY = g.y0;
        }
        if (g.phase !== "scroll") return;
      }
      if (g.phase === "scroll") {
        if (root) root.scrollTop -= g.y - g.lastScrollY;
        g.lastScrollY = g.y;
        return;
      }
      if (g.phase !== "scrub") return;
      e.preventDefault();
      const dx = g.x - g.x0;
      const vx = flickVelocity(g.samples, g.scrubT);
      if (dx <= -SWIPE_LEFT || (dx <= -FLICK_MIN && vx <= FLICK_VX)) {
        markHintSeen();
        endScrub(true);
        return;
      }
      scrubTo(g.y);
    };
    const onRelease = () => {
      if (!g) return;
      if (g.holdTimer) clearTimeout(g.holdTimer);
      if (g.phase === "scrub") {
        // quick left flick that ends on release
        const now = performance.now();
        const dx = g.x - g.x0;
        const vx = flickVelocity(g.samples, g.scrubT);
        const flick = dx <= -FLICK_MIN && vx <= FLICK_VX;
        markHintSeen();
        endScrub(dx <= -SWIPE_LEFT || flick);
      } else {
        g = null;
      }
    };
    rail.addEventListener("touchstart", onStart, { passive: true });
    rail.addEventListener("touchmove", onMove, { passive: false });
    rail.addEventListener("touchend", onRelease);
    rail.addEventListener("touchcancel", onRelease);
    return () => {
      rail.removeEventListener("touchstart", onStart);
      rail.removeEventListener("touchmove", onMove);
      rail.removeEventListener("touchend", onRelease);
      rail.removeEventListener("touchcancel", onRelease);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <>
    <aside
      ref={railRef}
      className={`thread-rail${hot ? " is-hot" : ""}`}
      aria-label="Jump to a message in this thread"
      onMouseEnter={() => {
        setHot(true);
        stay();
      }}
      onMouseMove={(e) => {
        if (isMobile()) return;
        onPointerY(e.clientY);
        stay();
      }}
      onMouseLeave={() => {
        setHot(false);
        onPointerY(null);
      }}
      /* v6.2: mobile touch is handled by native listeners below (non-passive touchmove). */
    >
      {items.map((item, i) => {
        const isActive = item.id === activeId;
        const isHover = item.id === hoveredId;
        return (
          <button
            key={item.id}
            ref={(el) => {
              tickEls.current[i] = el;
            }}
            type="button"
            className={`tr-tick${isActive ? " is-active" : ""}${isHover ? " is-hover" : ""}`}
            data-id={item.id}
            data-kind={item.kind}
            data-sender={item.sender}
            data-label={item.label}
            data-time={item.time}
            aria-current={isActive ? "true" : undefined}
            aria-label={`Jump to ${item.sender}, ${item.label}, ${item.time}`}
            onFocus={() => {
              const r = tickEls.current[i]?.getBoundingClientRect();
              if (r) {
                onPointerY(r.top + r.height / 2);
                setHot(true);
              }
              stay();
            }}
            onBlur={() => {
              onPointerY(null);
              setHot(false);
            }}
            onClick={() => {
              // v6.2: on mobile a tap/scroll in the edge zone never jumps; only swipe-left commits.
              if (isMobile() || suppressClickRef.current) return;
              jumpTo(item.id);
            }}
          >
            {/* v4: every item is the same plain tick; offer/booking differ by a subtle tint only. */}
            {/* v6: end caps live inside the bar so they inherit its exact length animation. */}
            <span className="tr-bar" aria-hidden="true">
              {item.kind === "offer" ? <span className="tr-cap tr-cap-offer" /> : null}
              {item.kind === "meeting" ? <span className="tr-cap tr-cap-meeting" /> : null}
            </span>

          </button>
        );
      })}
    </aside>
    {mounted ? createPortal(
    <>
    <div ref={cardRef} className="tr-card" hidden>
          {hovered ? (
            <>
              {/* v5: kind line, message/question, answer/reply, tag chips */}
              <div className="tr-card-head">
                <span className="tr-card-about" data-kind={hovered.kind}>
                  {hovered.kind === "event"
                    ? hovered.about || "Event"
                    : hovered.kind === "offer"
                      ? "Offer"
                      : hovered.kind === "meeting"
                        ? "Booking"
                        : "Message"}
                </span>
              </div>
              <div className="tr-card-msg">
                <b>{hovered.sender}</b>
                <p className="tr-card-snips">{hovered.label}</p>
                <span className="tr-card-time">{hovered.time}</span>
              </div>
              {reply ? (
                <div className="tr-card-reply">
                  <span className="tr-card-kind">Reply</span>
                  <b>{reply.sender}</b>
                  <p className="tr-card-snips">{reply.label}</p>
                  <span className="tr-card-time">{reply.time}</span>
                </div>
              ) : null}
              {hovered.tags && hovered.tags.length ? (
                <div className="tr-card-tags">
                  {hovered.tags.map((t) => (
                    <span key={t.key} className="tr-card-tag" data-tag={t.key}>
                      {t.text}
                    </span>
                  ))}
                </div>
              ) : null}
            </>
          ) : null}
    </div>
    {/* v6.2 mobile: first-time hint for the hold + swipe-left gesture */}
    <div
      ref={hintRef}
      className={`tr-swipe-hint${hintOn ? " is-on" : ""}`}
      hidden={!hintOn}
      aria-hidden="true"
    >
      <span className="tr-swipe-hint-arrow">&#8592;</span> swipe left to jump
    </div>
    </>,
      document.body,
    ) : null}
    </>
  );
}

export default ThreadRail;

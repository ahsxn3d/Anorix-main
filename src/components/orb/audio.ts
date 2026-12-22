/** Shared AudioContext for Nex. Must be unlocked inside a real user gesture. */
let ctx: AudioContext | null = null;
let hookedEl: HTMLMediaElement | null = null;
let analyser: AnalyserNode | null = null;
let buf: Uint8Array | null = null;

function AC(): typeof AudioContext | null {
  if (typeof window === "undefined") return null;
  return window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext || null;
}

export function noriAudioContext(): AudioContext | null {
  return ctx;
}

/** Resume (or create) the context and play a silent tick so later speech is allowed to start. */
export function unlockNoriAudio(): AudioContext | null {
  try {
    const Ctor = AC();
    if (!Ctor) return null;
    if (!ctx) ctx = new Ctor();
    if (ctx.state === "suspended") void ctx.resume();
    const tick = ctx.createBuffer(1, 1, ctx.sampleRate);
    const src = ctx.createBufferSource();
    src.buffer = tick;
    src.connect(ctx.destination);
    src.start(0);
    return ctx;
  } catch {
    return null;
  }
}

/** Connect the speech element once, on the shared context. Safe to call again with the same element. */
export function hookNoriMedia(el: HTMLMediaElement): { analyser: AnalyserNode; buf: Uint8Array } | null {
  const c = ctx;
  if (!c) return analyser && buf ? { analyser, buf } : null;
  try {
    if (hookedEl !== el) {
      const src = c.createMediaElementSource(el);
      const an = c.createAnalyser();
      an.fftSize = 256;
      src.connect(an);
      an.connect(c.destination);
      hookedEl = el;
      analyser = an;
      buf = new Uint8Array(an.frequencyBinCount);
    }
    if (c.state === "suspended") void c.resume();
    return analyser && buf ? { analyser, buf } : null;
  } catch {
    return analyser && buf ? { analyser, buf } : null;
  }
}

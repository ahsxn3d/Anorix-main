'use client';
/**
 * /nori: Nex's own page + playground. Live preview of the same NoriBody the site uses; every control
 * updates it instantly, and "Use this look everywhere" saves it to localStorage for the roaming Nex.
 */
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Btn, Split } from '../components/v6/r3/ui';
import { PixelBand } from '../components/home5/PixelBand';
import { NoriBody } from '../components/orb/NoriBody';
import { LINES, JOKES, EMO, TAB_BACK, type Mood } from '../components/orb/lines';
import { DEFAULT_LOOK, PRESETS, hasSavedLook, loadLook, lookVars, saveLook, swatchBg, type NoriLook, type NoriMode } from '../components/orb/look';
import '../components/orb/orb.css';
import './nori-page.css';

const MODES: { id: NoriMode; label: string; note: string }[] = [
  { id: 'guide', label: 'Walk me through', note: 'Sits beside each section and talks about it.' },
  { id: 'follow', label: 'Follow cursor', note: 'Trails your cursor like a pet.' },
  { id: 'stay', label: 'Stay put', note: 'Waits in the corner until you need him.' },
];
const SAYS: { id: string; label: string; mood: Mood }[] = [
  { id: 'p-nori', label: 'Hello', mood: 'happy' },
  { id: 'joke', label: 'Tell a joke', mood: 'happy' },
  { id: 'r-hi', label: 'Oh, hey', mood: 'happy' },
  { id: 'r-wow', label: 'Poke', mood: 'surprised' },
  { id: 'r-sleepy', label: 'Yawn', mood: 'sleepy' },
  { id: 'r-menu', label: 'Where to?', mood: 'thinking' },
  { id: 'tab', label: 'Tab came back', mood: 'excited' },
];
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

export const NoriPage: React.FC = () => {
  const [look, setLook] = useState<NoriLook>(DEFAULT_LOOK);
  const [mood, setMood] = useState<Mood>('happy');
  const [talking, setTalking] = useState(false);
  const [line, setLine] = useState<{ text: string; key: number }>({ text: LINES['p-nori'], key: 0 });
  const [custom, setCustom] = useState('');
  const [saved, setSaved] = useState(false);
  const [status, setStatus] = useState('');
  const stage = useRef<HTMLDivElement>(null);
  const audio = useRef<HTMLAudioElement | null>(null);
  const an = useRef<AnalyserNode | null>(null);
  const buf = useRef<Uint8Array | null>(null);
  const moodT = useRef(0);
  const jokeN = useRef(-1);

  useEffect(() => { setLook(loadLook()); setSaved(hasSavedLook()); }, []);

  // gaze, blink, lip sync
  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    let mx = -1, my = -1, raf = 0, nextBlink = performance.now() + 1500;
    const onMove = (e: PointerEvent) => { mx = e.clientX; my = e.clientY; };
    window.addEventListener('pointermove', onMove, { passive: true });
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const pv = el.querySelector<HTMLElement>('.nori-pv');
      if (pv && mx >= 0) {
        const r = pv.getBoundingClientRect();
        const dx = mx - (r.left + r.width / 2), dy = my - (r.top + r.height / 2), d = Math.hypot(dx, dy) || 1;
        const m = Math.min(1, d / 320);
        el.style.setProperty('--lx', ((dx / d) * 6 * m).toFixed(2));
        el.style.setProperty('--ly', ((dy / d) * 4.5 * m).toFixed(2));
      }
      if (now > nextBlink) {
        el.classList.add('is-blink');
        window.setTimeout(() => el.classList.remove('is-blink'), 140);
        nextBlink = now + 2200 + Math.random() * 4000;
      }
      if (an.current && buf.current && el.dataset.talking === '1') {
        an.current.getByteTimeDomainData(buf.current as Uint8Array<ArrayBuffer>);
        let p = 0;
        for (let i = 0; i < buf.current.length; i++) p = Math.max(p, Math.abs(buf.current[i] - 128));
        el.style.setProperty('--talk', Math.min(1, p / 48).toFixed(2));
      }
    };
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('pointermove', onMove); };
  }, []);

  const flash = (m: Mood, ms = 1800) => {
    window.clearTimeout(moodT.current);
    setMood(m);
    if (ms) moodT.current = window.setTimeout(() => setMood('happy'), ms);
  };

  const speak = useCallback((id: string | null, text: string) => {
    setLine({ text, key: Date.now() });
    const a = audio.current || (audio.current = new Audio());
    a.onended = null; a.pause();
    if (!id) { setTalking(false); return; }
    try {
      if (!an.current) {
        const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        const ctx = new AC();
        const src = ctx.createMediaElementSource(a);
        const node = ctx.createAnalyser(); node.fftSize = 256;
        src.connect(node); node.connect(ctx.destination);
        an.current = node; buf.current = new Uint8Array(node.frequencyBinCount);
      }
      if (an.current.context.state === 'suspended') (an.current.context as AudioContext).resume().catch(() => {});
    } catch { /* */ }
    a.src = `/orb/voice/${id}.mp3`;
    a.onended = () => setTalking(false);
    setTalking(true);
    a.play().catch(() => setTalking(false));
  }, []);

  const tabN = useRef(-1);
  const trigger = (s: typeof SAYS[number]) => {
    let id = s.id;
    if (id === 'joke') { jokeN.current = (jokeN.current + 1) % JOKES.length; id = JOKES[jokeN.current]; }
    if (id === 'tab') { tabN.current = (tabN.current + 1) % TAB_BACK.length; id = TAB_BACK[tabN.current]; }
    // each line carries its own emotion; hold it for about as long as he talks
    flash(EMO[id] ?? s.mood, Math.max(2400, LINES[id].length * 62));
    speak(id, LINES[id]);
  };

  const update = (p: Partial<NoriLook>) => { setLook((l) => ({ ...l, ...p })); setStatus(''); };
  const apply = () => { saveLook(look); setSaved(true); setStatus('Saved. Nex looks like this on every page now.'); flash('happy'); };
  const reset = () => { setLook({ ...DEFAULT_LOOK }); saveLook(null); setSaved(false); setStatus('Back to the original Nex.'); setMood('happy'); };

  const size = Math.round(190 * clamp(look.size, 0.6, 1.6));
  const words = line.text.split(/\s+/);

  return (
    <div className="ah-page v6-page r3-page np-page">
      <section className="r3-phero r3-phero--short np-hero">
        <div className="ah-glow" aria-hidden="true" />
        <div className="r3-wrap">
          <p className="r3-kicker"><span>01</span><i />Site guide</p>
          <h1 className="r3-d1 r3-anim"><Split text="Meet" /> <Split text="Nex." accent={['Nex.']} start={4} /></h1>
          <p className="r3-lead np-lead">The little glass orb who lives on Anorix. Nex walks you through every page, reads the room, makes faces and tells questionable jokes about CSS. This is his page. Go on, make him yours.</p>
        </div>
      </section>

      <section className="r3-sec np-play" id="playground" aria-label="Nex playground">
        <div className="r3-wrap np-grid">
          <div
            ref={stage}
            className="nori-stage np-stage"
            data-mood={mood}
            data-orb="v2"
            data-tint={look.tint}
            data-preset={look.preset}
            data-talking={talking ? '1' : '0'}
            style={{ ...lookVars(look), '--S': `${size}px`, '--bob': `${(2.8 / clamp(look.speed, 0.4, 2.2)).toFixed(2)}s` } as React.CSSProperties}
          >
            <div className="np-floor" aria-hidden="true" />
            <button type="button" className="nori-pv" aria-label="Poke Nex" onClick={() => trigger(SAYS[3])}>
              <span className="nori-shadow" aria-hidden="true" />
              <NoriBody />
              <span className="nori-zzz" aria-hidden="true"><i>z</i><i>z</i></span>
            </button>
            <div className="np-say" aria-live="polite">
              <p key={line.key}>{words.map((w, i) => <span key={i} style={{ animationDelay: `${i * 90}ms` }}>{w} </span>)}</p>
            </div>
          </div>

          <div className="np-ctrl">
            <div className="np-row">
              <p className="np-lab">Colour <em>{PRESETS.find((p) => p.id === look.preset)?.name}</em></p>
              <div className="np-swatches np-presets" role="radiogroup" aria-label="Orb colour">
                {PRESETS.map((p) => <button key={p.id} type="button" role="radio" aria-checked={look.preset === p.id} aria-label={p.name} title={p.name} className={look.preset === p.id ? 'is-on' : ''} style={{ background: swatchBg(p) }} onClick={() => update({ preset: p.id, glow: p.glow })} />)}
              </div>
            </div>

            <div className="np-row np-sliders">
              <label><span className="np-lab">Size <em>{Math.round(look.size * 100)}%</em></span>
                <input type="range" min={0.6} max={1.6} step={0.05} value={look.size} onChange={(e) => update({ size: +e.target.value })} />
              </label>
            </div>

            <div className="np-row">
              <p className="np-lab">On the site</p>
              <div className="np-chips" role="radiogroup" aria-label="How Nex moves on the site">
                {MODES.map((m) => <button key={m.id} type="button" role="radio" aria-checked={look.mode === m.id} className={look.mode === m.id ? 'is-on' : ''} onClick={() => update({ mode: m.id })}>{m.label}</button>)}
              </div>
              <p className="np-note">{MODES.find((m) => m.id === look.mode)?.note}</p>
            </div>

            <div className="np-row">
              <p className="np-lab">Make him talk</p>
              <div className="np-chips">
                {SAYS.map((s) => <button key={s.id} type="button" onClick={() => trigger(s)}>{s.label}</button>)}
              </div>
              <form className="np-custom" onSubmit={(e) => { e.preventDefault(); const t = custom.trim().slice(0, 120); if (t) { flash('happy', 2200); speak(null, t); setCustom(''); } }}>
                <input value={custom} onChange={(e) => setCustom(e.target.value)} maxLength={120} placeholder="Type something for Nex to say" aria-label="Type something for Nex to say" />
                <button type="submit">Say it</button>
              </form>
            </div>

            <div className="np-row np-apply">
              <button type="button" className="np-main" onClick={apply}>Use this look everywhere</button>
              <button type="button" className="np-ghost" onClick={reset} disabled={!saved && JSON.stringify(look) === JSON.stringify(DEFAULT_LOOK)}>Reset</button>
              <p className="np-note" aria-live="polite">{status || (saved ? 'Your Nex is on. Saved in this browser only.' : 'Changes stay here until you save them.')}</p>
            </div>
          </div>
        </div>
      </section>

      <PixelBand dir="in" />
      <section className="r3-sec r3-light np-what">
        <div className="r3-wrap">
          <p className="r3-kicker"><span>02</span><i />What he does</p>
          <h2 className="r3-h2">A guide, not a pop-up.</h2>
          <ol className="np-list">
            <li><b>Walks every page with you.</b><span>As you scroll, Nex hops to the section you&rsquo;re reading and says something about it. Change pages and he comes along.</span></li>
            <li><b>Has a face, and uses it.</b><span>Blinks, looks at what you hover, laughs at his own jokes and naps if you leave him alone too long.</span></li>
            <li><b>Talks, if you want him to.</b><span>His voice only plays after you&rsquo;ve clicked something, and one tap turns it off for good.</span></li>
            <li><b>Gives the tour.</b><span>On the home page he can take you through everything, with a spotlight, pause and skip.</span></li>
            <li><b>Stays light.</b><span>Pure CSS and SVG with one animation loop. No 3D engine, no tracking, and he calms right down if your device asks for reduced motion.</span></li>
          </ol>
        </div>
      </section>
      <PixelBand dir="out" />

      <section className="r3-endcta">
        <div className="r3-wrap r3-endcta-in">
          <h2 className="r3-h2">Want a Nex of your own? <em>Let&rsquo;s build one.</em></h2>
          <div className="r3-endcta-acts">
            <Btn href="/contact" label="Start a project" variant="solid" size="lg" arrow cursor="Go" />
            <Btn href="/" label="Back home" variant="ghost" size="lg" />
          </div>
        </div>
      </section>
    </div>
  );
};

export default NoriPage;

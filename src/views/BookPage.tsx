'use client';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { Split, Btn, Kicker } from '../components/v6/r3/ui';
import { PixelBand } from '../components/home5/PixelBand';
import '../components/home5/home5.css';
import '../components/book/book.css';

/**
 * Static booking screens. The dark booker is a faithful stand-in for the
 * Cal.com free-plan inline embed (dark theme + brand colour) until an Anorix
 * Cal.com account is connected. The week strip is site-side and static; it
 * will later read Cal.com availability. No fabricated meetings are shown.
 */
const PKT = 'Asia/Karachi';
const OPEN_START = 16; // 4 PM PKT
const OPEN_END = 22;   // 10 PM PKT
const SLOT_MIN = 30;
type CallKind = 'video' | 'voice';
type VoiceMode = 'audio' | 'callback';
type WhenKind = 'slot' | 'asap' | 'time' | 'range';
type HourMode = '12h' | '24h';

const ZONES: { id: string; label: string }[] = [
  { id: 'Asia/Karachi', label: 'Pakistan time (PKT)' },
  { id: 'UTC', label: 'UTC' },
  { id: 'Europe/London', label: 'London' },
  { id: 'Europe/Paris', label: 'Paris' },
  { id: 'Asia/Dubai', label: 'Dubai' },
  { id: 'Asia/Kolkata', label: 'India' },
  { id: 'Asia/Singapore', label: 'Singapore' },
  { id: 'Asia/Tokyo', label: 'Tokyo' },
  { id: 'Australia/Sydney', label: 'Sydney' },
  { id: 'America/New_York', label: 'New York' },
  { id: 'America/Chicago', label: 'Chicago' },
  { id: 'America/Denver', label: 'Denver' },
  { id: 'America/Los_Angeles', label: 'Los Angeles' },
];

function pad(n: number) { return String(n).padStart(2, '0'); }

function ymd(d: Date, zone: string) {
  const p = new Intl.DateTimeFormat('en-CA', { timeZone: zone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(d);
  return p; // YYYY-MM-DD
}

function weekdayIn(d: Date, zone: string) {
  return new Intl.DateTimeFormat('en-US', { timeZone: zone, weekday: 'short' }).format(d);
}

function isSunday(d: Date, zone = PKT) {
  return weekdayIn(d, zone) === 'Sun';
}

function startOfMonth(d: Date) {
  return new Date(d.getFullYear(), d.getMonth(), 1);
}

function addMonths(d: Date, n: number) {
  return new Date(d.getFullYear(), d.getMonth() + n, 1);
}

function monthLabel(d: Date) {
  return new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' }).format(d);
}

function isZone(id: string) {
  try {
    Intl.DateTimeFormat('en-US', { timeZone: id }).format(new Date());
    return true;
  } catch {
    return false;
  }
}

function addDaysYmd(dayStr: string, days: number) {
  const [y, m, d] = dayStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + days));
  return `${dt.getUTCFullYear()}-${pad(dt.getUTCMonth() + 1)}-${pad(dt.getUTCDate())}`;
}

/** An instant whose wall-clock in `zone` is dayStr + hour:minute. */
function zonedAt(zone: string, dayStr: string, hour: number, minute: number) {
  const guess = new Date(`${dayStr}T${pad(hour)}:${pad(minute)}:00Z`);
  const shown = new Intl.DateTimeFormat('en-CA', {
    timeZone: zone, year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  }).formatToParts(guess);
  const get = (t: string) => shown.find((p) => p.type === t)?.value || '00';
  const asShown = `${get('year')}-${get('month')}-${get('day')} ${get('hour')}:${get('minute')}`;
  const wanted = `${dayStr} ${pad(hour)}:${pad(minute)}`;
  const [sd, st] = asShown.split(' ');
  const [wd, wt] = wanted.split(' ');
  const a = Date.parse(`${sd}T${st}:00Z`);
  const b = Date.parse(`${wd}T${wt}:00Z`);
  return new Date(guess.getTime() + ((b - a) / 60000) * 60000);
}

function pktAt(day: Date, hour: number, minute: number) {
  return zonedAt(PKT, ymd(day, PKT), hour, minute);
}

function partsOf(d: Date, zone: string) {
  const shown = new Intl.DateTimeFormat('en-CA', {
    timeZone: zone, year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  }).formatToParts(d);
  const get = (t: string) => shown.find((p) => p.type === t)?.value || '00';
  const hour = Number(get('hour'));
  const minute = Number(get('minute'));
  return {
    ymd: `${get('year')}-${get('month')}-${get('day')}`,
    hour,
    minute,
    min: hour * 60 + minute,
  };
}

type OpenSeg = {
  date: string;
  startMin: number;
  endMin: number;
  start: Date;
  end: Date;
  pktYmd: string;
};

/** 4-10 PM PKT on a Pakistan calendar day, split if it crosses midnight in `zone`. */
function segsForPktDay(pktYmd: string, zone: string): OpenSeg[] {
  const start = zonedAt(PKT, pktYmd, OPEN_START, 0);
  const end = zonedAt(PKT, pktYmd, OPEN_END, 0);
  const s = partsOf(start, zone);
  const e = partsOf(end, zone);
  if (s.ymd === e.ymd) {
    return [{ date: s.ymd, startMin: s.min, endMin: e.min, start, end, pktYmd }];
  }
  const mid = zonedAt(zone, e.ymd, 0, 0);
  return [
    { date: s.ymd, startMin: s.min, endMin: 24 * 60, start, end: mid, pktYmd },
    { date: e.ymd, startMin: 0, endMin: e.min, start: mid, end, pktYmd },
  ];
}

function mondayYmd(d: Date, zone: string) {
  let stamp = ymd(d, zone);
  for (let i = 0; i < 7; i++) {
    const noon = zonedAt(zone, stamp, 12, 0);
    if (weekdayIn(noon, zone) === 'Mon') return stamp;
    stamp = addDaysYmd(stamp, -1);
  }
  return stamp;
}

function formatClock(min: number, zone: string, day: string, mode: HourMode) {
  const h = Math.floor(min / 60) % 24;
  const m = min % 60;
  const inst = min >= 24 * 60 ? zonedAt(zone, addDaysYmd(day, 1), 0, 0) : zonedAt(zone, day, h, m);
  return formatTime(inst, zone, mode);
}

function rangeLabel(seg: OpenSeg, zone: string, mode: HourMode) {
  const you = `${formatTime(seg.start, zone, mode)} \u2013 ${formatTime(seg.end, zone, mode)}`;
  const me = `${formatTime(seg.start, PKT, mode)} \u2013 ${formatTime(seg.end, PKT, mode)} Pakistan time`;
  return zone === PKT ? `${you} Pakistan time` : `${you} \u00b7 ${me}`;
}

function buildAxis(segs: OpenSeg[]) {
  if (!segs.length) return { start: 9 * 60, end: 21 * 60, step: 60 };
  const minS = Math.min(...segs.map((s) => s.startMin));
  const maxE = Math.max(...segs.map((s) => s.endMin));
  const wide = maxE - minS >= 14 * 60 || (minS <= 5 * 60 && maxE >= 20 * 60);
  if (wide) return { start: 0, end: 24 * 60, step: 120 };
  const start = Math.max(0, Math.floor(minS / 60) * 60 - 60);
  const end = Math.min(24 * 60, Math.ceil(maxE / 60) * 60 + 60);
  const spanH = (end - start) / 60;
  return { start, end, step: spanH > 12 ? 120 : 60 };
}


function slotsForDay(day: Date) {
  const out: Date[] = [];
  if (isSunday(day)) return out;
  const end = pktAt(day, OPEN_END, 0);
  for (let h = OPEN_START, m = 0; ; ) {
    const x = pktAt(day, h, m);
    if (x >= end) break;
    out.push(x);
    m += SLOT_MIN;
    if (m >= 60) { h += 1; m = 0; }
  }
  return out;
}

function formatTime(d: Date, zone: string, mode: HourMode) {
  return new Intl.DateTimeFormat('en-US', {
    timeZone: zone,
    hour: 'numeric',
    minute: '2-digit',
    hour12: mode === '12h',
  }).format(d);
}

function formatDayHead(d: Date, zone: string) {
  return new Intl.DateTimeFormat('en-US', { timeZone: zone, weekday: 'short', month: 'short', day: 'numeric' }).format(d);
}

function zoneLabel(id: string) {
  return ZONES.find((z) => z.id === id)?.label || id.replace(/_/g, ' ');
}

function parseWhen(v: string | null): WhenKind {
  if (v === 'asap' || v === 'time' || v === 'range' || v === 'slot') return v;
  return 'slot';
}

const FrostSelect: React.FC<{
  label: string;
  value: string;
  options: { id: string; label: string }[];
  onChange: (id: string) => void;
}> = ({ label, value, options, onChange }) => {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => {
      if (root.current && !root.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, [open]);
  const current = options.find((o) => o.id === value)?.label || value;
  return (
    <div className={`bk-sel ${open ? 'is-open' : ''}`} ref={root}>
      <button
        type="button"
        className="bk-sel-btn"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={label}
        onClick={() => setOpen((v) => !v)}
      >
        <span>{current}</span>
        <svg className="bk-sel-chev" viewBox="0 0 12 8" aria-hidden="true"><path d="M1 1.5L6 6.5L11 1.5" fill="none" stroke="currentColor" strokeWidth="1.6" /></svg>
      </button>
      {open ? (
        <ul className="bk-sel-menu" role="listbox" aria-label={label}>
          {options.map((o) => (
            <li key={o.id}>
              <button
                type="button"
                role="option"
                aria-selected={o.id === value}
                className={o.id === value ? 'is-on' : undefined}
                onClick={() => { onChange(o.id); setOpen(false); }}
              >
                {o.label}
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
};

export const BookPage: React.FC = () => {
  const search = useSearchParams();
  const router = useRouter();
  const path = usePathname() || '/book';
  const [call, setCall] = useState<CallKind>(search.get('call') === 'voice' ? 'voice' : 'video');
  const [voice, setVoice] = useState<VoiceMode>(search.get('voice') === 'callback' ? 'callback' : 'audio');
  const [when, setWhen] = useState<WhenKind>(parseWhen(search.get('when')));
  const tzParam = search.get('tz');
  const [zone, setZone] = useState(() => (tzParam && isZone(tzParam) ? tzParam : PKT));
  const [hourMode, setHourMode] = useState<HourMode>('12h');
  const [cursor, setCursor] = useState(() => startOfMonth(new Date()));
  const [picked, setPicked] = useState<Date>(() => new Date());
  const [mounted, setMounted] = useState(false);
  const [slot, setSlot] = useState<Date | null>(null);
  const [phone, setPhone] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [note, setNote] = useState('');
  const [wantDate, setWantDate] = useState('');
  const [wantTime, setWantTime] = useState('');
  const [rangeFrom, setRangeFrom] = useState('');
  const [rangeTo, setRangeTo] = useState('');
  const [winFrom, setWinFrom] = useState('16:00');
  const [winTo, setWinTo] = useState('22:00');

  useEffect(() => {
    const n = new Date();
    setMounted(true);
    setCursor(startOfMonth(n));
    setPicked(n);
    const forced = search.get('tz');
    if (forced && isZone(forced)) {
      setZone(forced);
      return;
    }
    try {
      const z = Intl.DateTimeFormat().resolvedOptions().timeZone;
      if (z) setZone(z);
    } catch { /* keep PKT */ }
  }, [search]);

  const zoneOptions = useMemo(() => {
    const list = [...ZONES];
    if (zone && !list.some((z) => z.id === zone)) list.unshift({ id: zone, label: zone.replace(/_/g, ' ') });
    return list;
  }, [zone]);

  const writeQuery = (next: { call?: CallKind; voice?: VoiceMode; when?: WhenKind; zone?: string }) => {
    const c = next.call ?? call;
    const v = next.voice ?? voice;
    const w = next.when ?? when;
    const z = next.zone ?? zone;
    const q = new URLSearchParams();
    if (c === 'voice') q.set('call', 'voice');
    if (c === 'voice' && v === 'callback') q.set('voice', 'callback');
    if (w !== 'slot') q.set('when', w);
    if (z) q.set('tz', z);
    const s = q.toString();
    router.replace(s ? `${path}?${s}` : path, { scroll: false });
  };

  const chooseZone = (z: string) => { setZone(z); writeQuery({ zone: z }); };

  const chooseCall = (c: CallKind) => { setCall(c); writeQuery({ call: c }); };
  const chooseVoice = (v: VoiceMode) => { setVoice(v); writeQuery({ voice: v }); };
  const chooseWhen = (w: WhenKind) => { setWhen(w); writeQuery({ when: w }); };

  const daysInMonth = useMemo(() => {
    const first = startOfMonth(cursor);
    const startWeekday = first.getDay(); // 0 Sun
    const cells: (Date | null)[] = [];
    for (let i = 0; i < startWeekday; i++) cells.push(null);
    const dim = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
    for (let d = 1; d <= dim; d++) cells.push(new Date(first.getFullYear(), first.getMonth(), d));
    return cells;
  }, [cursor]);

  const todayPkt = ymd(new Date(), PKT);
  const todayZone = ymd(new Date(), zone);
  const pickedStamp = ymd(picked, PKT);
  const daySlots = useMemo(() => slotsForDay(picked), [picked]);

  const weekModel = useMemo(() => {
    const pktMon = mondayYmd(picked, PKT);
    const segs: OpenSeg[] = [];
    for (let i = 0; i < 6; i++) segs.push(...segsForPktDay(addDaysYmd(pktMon, i), zone));
    const dates = Array.from(new Set(segs.map((s) => s.date))).sort();
    const axis = buildAxis(segs);
    const hours: number[] = [];
    for (let m = axis.start; m <= axis.end; m += axis.step) hours.push(m);
    const span = Math.max(1, axis.end - axis.start);
    const pct = (min: number) => ((min - axis.start) / span) * 100;
    const labelDay = dates[0] || pktMon;
    return { segs, dates, axis, hours, span, pct, labelDay };
  }, [picked, zone]);

  const [step, setStep] = useState(0);
  const goStep = (n: number, id: string) => {
    setStep(n);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const selectedLabel = call === 'video' ? 'Video meeting' : 'Voice call';
  const selectedWhere = call === 'video'
    ? 'Google Meet'
    : voice === 'callback'
      ? 'I call you'
      : 'Google Meet, audio only';

  const dualWant = useMemo(() => {
    if (!wantDate || !wantTime) return null;
    const local = new Date(`${wantDate}T${wantTime}:00`);
    if (Number.isNaN(local.getTime())) return null;
    // treat entered time as the viewer's zone by building from formatter isn't perfect;
    // the input is in the viewer's local clock (browser). Show it in both zones.
    return {
      you: new Intl.DateTimeFormat('en-US', { weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit', hour12: hourMode === '12h' }).format(local),
      me: new Intl.DateTimeFormat('en-US', { timeZone: PKT, weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit', hour12: hourMode === '12h', timeZoneName: 'short' }).format(local),
    };
  }, [wantDate, wantTime, hourMode]);

  const dualRange = useMemo(() => {
    if (!rangeFrom || !rangeTo || !winFrom || !winTo) return null;
    const a = new Date(`${rangeFrom}T${winFrom}:00`);
    const b = new Date(`${rangeTo}T${winTo}:00`);
    if (Number.isNaN(a.getTime()) || Number.isNaN(b.getTime())) return null;
    const fmt = (d: Date, z?: string) => new Intl.DateTimeFormat('en-US', {
      timeZone: z, weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit', hour12: hourMode === '12h', ...(z ? { timeZoneName: 'short' as const } : {}),
    }).format(d);
    return {
      you: `${fmt(a)} – ${fmt(b)}`,
      me: `${fmt(a, PKT)} – ${fmt(b, PKT)}`,
    };
  }, [rangeFrom, rangeTo, winFrom, winTo, hourMode]);

  return (
    <div className="ah-page v6-page r3-page">
      <section className="r3-phero r3-phero--short">
        <div className="ah-glow" aria-hidden="true" />
        <div className="r3-wrap">
          <p className="r3-kicker"><span>01</span><i />Book a call</p>
          <h1 className="r3-d1 r3-anim"><Split text="Pick a time that works." accent={['works.']} /></h1>
          <p className="r3-lead">
            A short call with me, not a sales team. I am usually free 4–10 PM Pakistan time, Monday to Saturday.
            Video is on Google Meet. For a voice call you can use Meet with the camera off, or leave a number and I will call you.
          </p>
        </div>
      </section>

      <section className="r3-sec r4-builder-sec">
        <div className="r3-wrap bk-page">
          <div className="r4-builder-head">
            <div>
              <Kicker n="02">Book a call</Kicker>
              <h2 className="r3-h2" data-r>Tell me how to reach you, then <em>pick a time.</em></h2>
            </div>
            <p className="r3-lead" data-r>Same brief flow you already know. Choose video or voice, see when I am free, and pick a slot or send a request.</p>
          </div>
          <div className="r4-bb r4-bb--embed is-dark">
            <div className="r4-bb-main">
              <div className="r4-bb-prog" style={{ ['--p' as string]: (step + 1) / 3 }}>
                <span className="r4-bb-prog-bar"><i /></span>
                <ol role="tablist" aria-label="Booking steps">
                  {[
                    [0, 'talk', 'How we will talk'],
                    [1, 'time', 'Pick a time'],
                    [2, 'request', 'Send a request'],
                  ].map(([n, id, label]) => (
                    <li key={id}>
                      <button
                        type="button"
                        role="tab"
                        aria-selected={step === n}
                        data-on={step === n ? '1' : undefined}
                        data-done={step > (n as number) ? '1' : undefined}
                        onClick={() => goStep(n as number, id as string)}
                      >
                        <span>{String((n as number) + 1).padStart(2, '0')}</span>{label}
                      </button>
                    </li>
                  ))}
                </ol>
              </div>

              <div className="bk-choice" id="talk">
          <h3 className="r4-bb-q">How should we talk?</h3>
          <p className="r4-bb-hint">Choose one. You can change this later, next to the calendar.</p>
          <div className="r4-intents" role="radiogroup" aria-label="How we will talk" data-r>
            <button
              type="button"
              className="r4-intent"
              role="radio"
              aria-checked={call === 'video'}
              data-on={call === 'video' ? '1' : undefined}
              onClick={() => chooseCall('video')}
            >
              <i className="r4-chip-ck" aria-hidden="true" />
              <span className="r4-chip-l">Video meeting<small>Google Meet, with video. I will send the link with the booking.</small></span>
            </button>
            <button
              type="button"
              className="r4-intent"
              role="radio"
              aria-checked={call === 'voice'}
              data-on={call === 'voice' ? '1' : undefined}
              onClick={() => chooseCall('voice')}
            >
              <i className="r4-chip-ck" aria-hidden="true" />
              <span className="r4-chip-l">Voice call<small>No camera. Use Meet audio, or leave a number and I will call you.</small></span>
            </button>
          </div>
          {call === 'voice' ? (
            <div className="bk-voice" data-r>
              <div className="r4-chips" role="radiogroup" aria-label="Voice call options">
                <button type="button" className="r4-chip" data-on={voice === 'audio' ? '1' : undefined} aria-checked={voice === 'audio'} role="radio" onClick={() => chooseVoice('audio')}>
                  <i className="r4-chip-ck" aria-hidden="true" /><span className="r4-chip-l">Meet audio only</span>
                </button>
                <button type="button" className="r4-chip" data-on={voice === 'callback' ? '1' : undefined} aria-checked={voice === 'callback'} role="radio" onClick={() => chooseVoice('callback')}>
                  <i className="r4-chip-ck" aria-hidden="true" /><span className="r4-chip-l">Call me</span>
                </button>
              </div>
              {voice === 'callback' ? (
                <div className="r4-bb-field bk-voice-fields">
                  <label htmlFor="bk-phone">Your number <span>so I can call you. I never show mine.</span></label>
                  <input id="bk-phone" type="tel" autoComplete="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Include your country code" />
                </div>
              ) : null}
            </div>
          ) : null}
              </div>

              <div className="bk-stage" id="time">
          <h3 className="r4-bb-q">When are you free?</h3>
          {mounted ? <div data-r>
            <p className="r4-bb-hint">
              The highlighted band is when I am usually free, 4–10 PM Pakistan time, Monday to Saturday.
              Empty time is outside those hours, not a booked meeting. Times below are shown in {zoneLabel(zone)}.
            </p>
            <div className="bk-week-tz">
              <FrostSelect label="Your time zone" value={zone} options={zoneOptions} onChange={chooseZone} />
            </div>
            <div
              className="bk-week"
              role="group"
              aria-label="Usual weekly hours"
              style={{ ['--bk-hours' as string]: String((weekModel.axis.end - weekModel.axis.start) / 60) }}
            >
              <div className="bk-week-headrow">
                <span className="bk-week-corner">Hours</span>
                {weekModel.dates.map((date) => {
                  const noon = zonedAt(zone, date, 12, 0);
                  const colSegs = weekModel.segs.filter((s) => s.date === date);
                  const pktStamp = colSegs[0]?.pktYmd || date;
                  const on = pktStamp === pickedStamp;
                  const today = date === todayZone;
                  return (
                    <button
                      key={date}
                      type="button"
                      className={`bk-week-dhead${on ? ' is-on' : ''}${today ? ' is-today' : ''}`}
                      onClick={() => {
                        const inst = colSegs[0]?.start || noon;
                        setPicked(inst);
                        setSlot(null);
                        setCursor(startOfMonth(inst));
                      }}
                    >
                      <b>{weekdayIn(noon, zone)}</b>
                      <span>{new Intl.DateTimeFormat('en-US', { timeZone: zone, day: 'numeric', month: 'short' }).format(noon)}</span>
                    </button>
                  );
                })}
              </div>
              <div className="bk-week-body">
                <div className="bk-week-lines" aria-hidden="true">
                  {weekModel.hours.map((m) => (
                    <div key={m} className="bk-week-line" style={{ top: `${weekModel.pct(m)}%` }}>
                      <span>{formatClock(m, zone, weekModel.labelDay, hourMode)}</span>
                    </div>
                  ))}
                </div>
                <div className="bk-week-cols">
                  {weekModel.dates.map((date) => {
                    const colSegs = weekModel.segs.filter((s) => s.date === date);
                    const pktStamp = colSegs[0]?.pktYmd || date;
                    const on = pktStamp === pickedStamp;
                    const today = date === todayZone;
                    const noon = zonedAt(zone, date, 12, 0);
                    return (
                      <button
                        key={date}
                        type="button"
                        className={`bk-week-col${on ? ' is-on' : ''}${today ? ' is-today' : ''}`}
                        aria-label={colSegs[0] ? rangeLabel(colSegs[0], zone, hourMode) : weekdayIn(noon, zone)}
                        onClick={() => {
                          const inst = colSegs[0]?.start || noon;
                          setPicked(inst);
                          setSlot(null);
                          setCursor(startOfMonth(inst));
                        }}
                      >
                        {colSegs.map((seg) => {
                          const top = weekModel.pct(seg.startMin);
                          const height = Math.max(weekModel.pct(seg.endMin) - top, 2);
                          const label = rangeLabel(seg, zone, hourMode);
                          return (
                            <span
                              key={`${seg.pktYmd}-${seg.startMin}`}
                              className="bk-week-band"
                              style={{ top: `${top}%`, height: `${height}%` }}
                              title={label}
                            >
                              <span className="bk-week-tip">{label}</span>
                            </span>
                          );
                        })}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>


          <div className="bk-cal" data-r>
            <div className="bk-cal-grid">
              <div className="bk-cal-pane">
                <p className="bk-cal-k">Intro call</p>
                <h3 className="bk-cal-title">{selectedLabel}</h3>
                <p className="bk-cal-lede">A short call about your project. I will confirm the time with you.</p>
                <div className="bk-godly" role="radiogroup" aria-label="Call type">
                  <button type="button" className={call === 'video' ? 'is-on' : undefined} aria-checked={call === 'video'} role="radio" onClick={() => chooseCall('video')}>Video</button>
                  <button type="button" className={call === 'voice' ? 'is-on' : undefined} aria-checked={call === 'voice'} role="radio" onClick={() => chooseCall('voice')}>Voice</button>
                </div>
                <ul className="bk-cal-meta">
                  <li>{SLOT_MIN} minutes</li>
                  <li>{selectedWhere}</li>
                  <li>{zoneLabel(zone)}</li>
                </ul>
              </div>
              <div className="bk-cal-pane">
                <div className="bk-month-head">
                  <b>{monthLabel(cursor)}</b>
                  <div className="bk-month-nav">
                    <button type="button" aria-label="Previous month" onClick={() => setCursor((c) => addMonths(c, -1))}>‹</button>
                    <button type="button" aria-label="Next month" onClick={() => setCursor((c) => addMonths(c, 1))}>›</button>
                  </div>
                </div>
                <div className="bk-dow" aria-hidden="true">{['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => <span key={d}>{d}</span>)}</div>
                <div className="bk-cells">
                  {daysInMonth.map((d, i) => {
                    if (!d) return <span key={`e${i}`} className="bk-cell" />;
                    const open = !isSunday(d);
                    const stamp = ymd(d, PKT);
                    const on = stamp === pickedStamp;
                    const today = stamp === todayPkt;
                    return (
                      <button
                        key={stamp}
                        type="button"
                        disabled={!open}
                        className={`bk-cell${open ? ' is-open' : ''}${on ? ' is-on' : ''}${today ? ' is-today' : ''}`}
                        onClick={() => { if (open) { setPicked(d); setSlot(null); } }}
                      >
                        {d.getDate()}
                      </button>
                    );
                  })}
                </div>
              </div>
              <div className="bk-cal-pane">
                <div className="bk-slots-head">
                  <b>{formatDayHead(picked, zone)}</b>
                  <div className="bk-hm" role="group" aria-label="Clock format">
                    <button type="button" className={hourMode === '12h' ? 'is-on' : undefined} onClick={() => setHourMode('12h')}>12h</button>
                    <button type="button" className={hourMode === '24h' ? 'is-on' : undefined} onClick={() => setHourMode('24h')}>24h</button>
                  </div>
                </div>
                {when === 'slot' ? (
                  daySlots.length ? (
                    <div className="bk-slots">
                      {daySlots.map((t) => {
                        const on = slot?.getTime() === t.getTime();
                        return (
                          <button
                            key={t.toISOString()}
                            type="button"
                            className={`bk-slot${on ? ' is-on' : ''}`}
                            onClick={() => setSlot(t)}
                          >
                            {formatTime(t, zone, hourMode)}
                          </button>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="bk-cal-empty">I am not free on Sundays. Pick a day from Monday to Saturday.</p>
                  )
                ) : (
                  <p className="bk-cal-empty">You are sending a time request instead of picking a slot. I will confirm it with you.</p>
                )}
              </div>
            </div>
            <div className="bk-cal-foot">Cal.com</div>
          </div>
          </div> : <div data-r aria-hidden="true" className="bk-week" style={{ minHeight: 280 }} />}

          <div className="bk-when" id="request" data-r>
            <h3 className="r4-bb-q">If those times do not work</h3>
            <p className="r4-bb-hint">Send me a request and I will confirm a time.</p>
            <div className="r4-chips" role="radiogroup" aria-label="How you want to choose a time">
              <button type="button" className="r4-chip" data-on={when === 'slot' ? '1' : undefined} role="radio" aria-checked={when === 'slot'} onClick={() => chooseWhen('slot')}>
                <i className="r4-chip-ck" aria-hidden="true" /><span className="r4-chip-l">Pick a slot</span>
              </button>
              <button type="button" className="r4-chip" data-on={when === 'asap' ? '1' : undefined} role="radio" aria-checked={when === 'asap'} onClick={() => chooseWhen('asap')}>
                <i className="r4-chip-ck" aria-hidden="true" /><span className="r4-chip-l">As soon as possible</span>
              </button>
              <button type="button" className="r4-chip" data-on={when === 'time' ? '1' : undefined} role="radio" aria-checked={when === 'time'} onClick={() => chooseWhen('time')}>
                <i className="r4-chip-ck" aria-hidden="true" /><span className="r4-chip-l">Request a specific time</span>
              </button>
              <button type="button" className="r4-chip" data-on={when === 'range' ? '1' : undefined} role="radio" aria-checked={when === 'range'} onClick={() => chooseWhen('range')}>
                <i className="r4-chip-ck" aria-hidden="true" /><span className="r4-chip-l">I am free in a range</span>
              </button>
            </div>

            {when !== 'slot' ? (
              <div className="bk-request">
                {when === 'asap' ? (
                  <p className="r4-bb-hint">I will offer the earliest time I can, and confirm it with you before it is booked.</p>
                ) : null}
                {when === 'time' ? (
                  <div className="r4-bb-fields" style={{ marginBottom: 14 }}>
                    <div className="r4-bb-field">
                      <label htmlFor="bk-date">Date you want</label>
                      <input id="bk-date" type="date" value={wantDate} onChange={(e) => setWantDate(e.target.value)} />
                    </div>
                    <div className="r4-bb-field">
                      <label htmlFor="bk-time">Time you want <span>in {zoneLabel(zone)}</span></label>
                      <input id="bk-time" type="time" value={wantTime} onChange={(e) => setWantTime(e.target.value)} />
                    </div>
                  </div>
                ) : null}
                {when === 'range' ? (
                  <div className="r4-bb-fields" style={{ marginBottom: 14 }}>
                    <div className="r4-bb-field">
                      <label htmlFor="bk-from">From this day</label>
                      <input id="bk-from" type="date" value={rangeFrom} onChange={(e) => setRangeFrom(e.target.value)} />
                    </div>
                    <div className="r4-bb-field">
                      <label htmlFor="bk-to">To this day</label>
                      <input id="bk-to" type="date" value={rangeTo} onChange={(e) => setRangeTo(e.target.value)} />
                    </div>
                    <div className="r4-bb-field">
                      <label htmlFor="bk-win-from">Window starts <span>in {zoneLabel(zone)}</span></label>
                      <input id="bk-win-from" type="time" value={winFrom} onChange={(e) => setWinFrom(e.target.value)} />
                    </div>
                    <div className="r4-bb-field">
                      <label htmlFor="bk-win-to">Window ends</label>
                      <input id="bk-win-to" type="time" value={winTo} onChange={(e) => setWinTo(e.target.value)} />
                    </div>
                  </div>
                ) : null}
                {when === 'time' && dualWant ? (
                  <p className="bk-readout">That is <b>{dualWant.you}</b> for you, and <b>{dualWant.me}</b> for me.</p>
                ) : null}
                {when === 'range' && dualRange ? (
                  <p className="bk-readout">That range is <b>{dualRange.you}</b> for you, and <b>{dualRange.me}</b> for me.</p>
                ) : null}
                <div className="r4-bb-fields" style={{ marginTop: 16 }}>
                  <div className="r4-bb-field">
                    <label htmlFor="bk-name">Your name</label>
                    <input id="bk-name" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} />
                  </div>
                  <div className="r4-bb-field">
                    <label htmlFor="bk-email">Email</label>
                    <input id="bk-email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
                  </div>
                  <div className="r4-bb-field" style={{ gridColumn: '1 / -1' }}>
                    <label htmlFor="bk-note">Note <span>optional</span></label>
                    <input id="bk-note" value={note} onChange={(e) => setNote(e.target.value)} />
                  </div>
                </div>
                <div className="r4-bb-send-wrap">
                  <Btn className="r4-bb-send" label="Send the request" variant="solid" />
                  <p className="r4-bb-wire">I will confirm the time with you before it is booked.</p>
                </div>
              </div>
            ) : null}
          </div>
            </div>
          </div>
        </div>
        </div>
      </section>

      <PixelBand dir="in" />
      <section className="r3-sec r3-light r4-next">
        <div className="r3-wrap">
          <Kicker n="03" light>What happens next</Kicker>
          <h2 className="r3-h2" data-r>What happens <em>next.</em></h2>
          <ol className="r4-next-list">
            {[
              ['You pick a time, or send a request', 'A slot from the calendar is held once booking is connected. A request comes to me first, and I confirm it with you.'],
              ['I write back', 'You get the time in writing, plus a Google Meet link, or I call the number you left.'],
              ['We talk it through', 'A short call is enough to look at the brief and agree what happens after.'],
            ].map(([t, d], i) => (
              <li key={t} className="r4-cell" data-r style={{ ['--i' as string]: i }}>
                <div className="r4-card r4-next-card">
                  <span className="r4-sweep" aria-hidden="true" />
                  <span className="r4-next-n">{String(i + 1).padStart(2, '0')}</span>
                  <b>{t}</b>
                  <p>{d}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>
      <PixelBand dir="out" />
    </div>
  );
};

export default BookPage;

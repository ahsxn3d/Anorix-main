'use client';

import React, { useActionState, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useFormStatus } from 'react-dom';
import { Wordmark } from '../components/site/Logo';
import { ChamberMark } from '../components/site/ChamberMark';
import {
  signInAction,
  signUpAction,
  oauthSignInAction,
  requestPasswordResetAction,
  resetPasswordAction,
  type AuthFormState,
} from '../lib/auth-actions';
import '../components/site/auth.css';
import { SiteAtmosphere } from '@/components/site/SiteAtmosphere';
import { AuthPortalFrame } from '@/components/site/OrbPortalFrame';
import { markAccountEntry, softNavigate } from '@/components/site/navigate';

export type OAuthAvailability = { google: boolean; github: boolean };

/* ---------- icons ---------- */
const GoogleIcon = () => (<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>);
const GitHubIcon = () => (<svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.1.79-.25.79-.56v-1.97c-3.2.7-3.87-1.54-3.87-1.54-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.71 1.26 3.37.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.29 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.8 1.19 1.83 1.19 3.09 0 4.42-2.69 5.39-5.26 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5z"/></svg>);
const Eye = ({ off }: { off?: boolean }) => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {off ? (<><path d="M3 3l18 18" /><path d="M10.6 5.1A9.8 9.8 0 0 1 12 5c5 0 8.6 4.3 9.6 6.4a1.4 1.4 0 0 1 0 1.2 15 15 0 0 1-2.8 3.7" /><path d="M6.6 6.6A15.4 15.4 0 0 0 2.4 11.4a1.4 1.4 0 0 0 0 1.2C3.4 14.7 7 19 12 19c1.7 0 3.2-.5 4.5-1.2" /><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" /></>)
      : (<><path d="M2.4 11.4C3.4 9.3 7 5 12 5s8.6 4.3 9.6 6.4a1.4 1.4 0 0 1 0 1.2C20.6 14.7 17 19 12 19s-8.6-4.3-9.6-6.4a1.4 1.4 0 0 1 0-1.2z" /><circle cx="12" cy="12" r="3" /></>)}
  </svg>
);
const AlertIcon = ({ ok }: { ok?: boolean }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="12" cy="12" r="9.5" />{ok ? <path d="M8 12.5l2.6 2.6L16 9.6" /> : <><path d="M12 7.5v5.5" /><path d="M12 16.5h.01" /></>}
  </svg>
);
const ArrowLeft = () => (<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M19 12H5" /><path d="M11 18l-6-6 6-6" /></svg>);

/* ---------- page ---------- */
// optional page photo, detected at build time in next.config.mjs (public/auth/bg.webp|jpg)
const BG_IMG = process.env.AUTH_BG_IMG || '';
/* ---------- backdrop ----------
 * The homepage surface: the hero's #070b14 ground with its coral + teal glow fields and the quiet wind + leaves layer
 * (SiteAtmosphere), the same one behind the loading screen. Cards, fields and buttons sit on top unchanged. */
const Backdrop: React.FC = () => (
  <div className="ax-bg" aria-hidden="true">{BG_IMG ? null : <SiteAtmosphere />}</div>
);

// Nex is parked for Operation 1 (config/flags.ts), so the card has no icon slot; the data-nori hints below stay inert.

const AuthSwitchLink: React.FC<{ href: string; children: React.ReactNode }> = ({ href, children }) => {
  const router = useRouter();
  const onClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    const card = document.querySelector<HTMLElement>('.ax-card');
    if (card) card.classList.add('is-switching');
    window.setTimeout(() => router.push(href), 190);
  };
  return <Link className="ax-link" href={href} onClick={onClick}>{children}</Link>;
};

const Page: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className={`ax-page ${BG_IMG ? 'has-bg' : ''}`} style={BG_IMG ? { ['--ax-bg' as string]: `url(${BG_IMG})` } : undefined}>
    <Backdrop />
    <AuthPortalFrame />
    <div className="ax-bar">
      <Link href="/" className="ax-logo" aria-label="Anorix home"><ChamberMark title="Anorix" /><Wordmark /></Link>
      <Link href="/" className="ax-back"><ArrowLeft /> Back to website</Link>
    </div>
    <section className="ax-card" data-nori-fast>{children}</section>
  </div>
);

const Head: React.FC<{ title: string; children?: React.ReactNode }> = ({ title, children }) => (
  <div className="ax-head"><h1>{title}</h1>{children ? <p>{children}</p> : null}</div>
);

/** Inside of the site's shared button (components/v6/r3/ui.tsx Btn): fill wipe + rolled label. */
const BtnFace: React.FC<{ label: string; icon?: React.ReactNode }> = ({ label, icon }) => (
  <>
    <span className="r3-btn-fill" aria-hidden="true" />
    {icon}
    <span className="r3-btn-lbl" aria-hidden="true"><span>{label}</span><span aria-hidden="true" data-dup={label} /></span>
  </>
);

/** Primary Continue: the site's cream button. Muted until the form is valid, but stays clickable so the browser can point at what's missing. */
const Submit: React.FC<{ label: string; busy: string; ready: boolean; nori: string }> = ({ label, busy, ready, nori }) => {
  const { pending } = useFormStatus();
  // not ready: a short 'no' shake (once per hover entry, and on click) + a brief outline on the fields still missing
  const nope = (e: React.SyntheticEvent<HTMLButtonElement>) => {
    if (ready || pending) return;
    const b = e.currentTarget;
    b.classList.remove('is-nope'); void b.offsetWidth; b.classList.add('is-nope');
    window.setTimeout(() => b.classList.remove('is-nope'), 320);
    const bad = b.form ? [...b.form.querySelectorAll<HTMLElement>('input:invalid')] : [];
    bad.forEach((el) => el.classList.add('is-flag'));
    window.setTimeout(() => bad.forEach((el) => el.classList.remove('is-flag')), 900);
  };
  return (
    <button className={`r3-btn r3-edge r3-btn--ghost ax-soc ax-submit ${ready ? 'is-ready' : ''} ${pending ? 'is-pending' : ''}`} type="submit" disabled={pending} aria-busy={pending} aria-label={pending ? busy : label} data-nori={nori} onPointerEnter={nope} onClick={nope}>
      <BtnFace label={pending ? busy : label} icon={pending ? <span className="ax-submit-spin" aria-hidden="true" /> : undefined} />
    </button>
  );
};

/** form wrapper that tracks native validity for the muted Continue state */
const useReady = () => {
  const [ready, setReady] = useState(false);
  const onInput = (e: React.FormEvent<HTMLFormElement>) => setReady(e.currentTarget.checkValidity());
  return { ready, onInput, onChange: onInput };
};

const Alert: React.FC<{ kind?: 'error' | 'ok' | 'note'; children: React.ReactNode }> = ({ kind = 'error', children }) => (
  <p className={`ax-alert ${kind === 'ok' ? 'is-ok' : kind === 'note' ? 'is-note' : ''}`} role={kind === 'error' ? 'alert' : 'status'}>
    <AlertIcon ok={kind === 'ok'} /><span>{children}</span>
  </p>
);

type FieldProps = React.InputHTMLAttributes<HTMLInputElement> & { label: string; invalid?: boolean; extra?: React.ReactNode };
const Field: React.FC<FieldProps> = ({ label, invalid, extra, id, placeholder, ...p }) => {
  const fid = id || `ax-${p.name}`;
  return (
    <div className="ax-field">
      {extra ? <div className="ax-label" style={{ justifyContent: 'flex-end' }}>{extra}</div> : null}
      <div className="ax-float">
        <input id={fid} className="ax-float-in" placeholder=" " aria-invalid={invalid || undefined} {...p} />
        <label htmlFor={fid} className="ax-float-lbl">{label}</label>
      </div>
    </div>
  );
};

const PasswordField: React.FC<FieldProps> = ({ label, invalid, extra, id, placeholder, ...p }) => {
  const [show, setShow] = useState(false);
  const fid = id || `ax-${p.name}`;
  return (
    <div className="ax-field">
      {extra ? <div className="ax-label" style={{ justifyContent: 'flex-end' }}>{extra}</div> : null}
      <div className="ax-pw ax-float">
        <input id={fid} className="ax-float-in" placeholder=" " style={{ paddingRight: 44 }} type={show ? 'text' : 'password'} aria-invalid={invalid || undefined} {...p} />
        <label htmlFor={fid} className="ax-float-lbl">{label}</label>
        <button type="button" className="ax-eye" aria-label={show ? 'Hide password' : 'Show password'} aria-pressed={show} aria-controls={fid} onClick={() => setShow((v) => !v)}><Eye off={show} /></button>
      </div>
    </div>
  );
};

const PROVIDERS = [
  { id: 'google', name: 'Google', Icon: GoogleIcon, nori: 'au-google' },
  { id: 'github', name: 'GitHub', Icon: GitHubIcon, nori: 'au-github' },
] as const;

/** Google and GitHub, stacked, in the site's secondary (ghost) button. Missing keys: a short inline note instead of an error. */
const Social: React.FC<{ oauth: OAuthAvailability; next: string }> = ({ oauth, next }) => {
  const [note, setNote] = useState('');
  return (
    <div className="ax-social">
      {PROVIDERS.map(({ id, name, Icon, nori }) =>
        oauth[id] ? (
          <form key={id} action={oauthSignInAction} onSubmit={markAccountEntry}>
            <input type="hidden" name="provider" value={id} />
            <input type="hidden" name="next" value={next} />
            <button className={SOC} type="submit" aria-label={`Continue with ${name}`} data-nori={nori}><BtnFace icon={<Icon />} label={`Continue with ${name}`} /></button>
          </form>
        ) : (
          <button key={id} className={SOC} type="button" data-soon="true" aria-label={`Continue with ${name}`} aria-describedby="ax-soc-note" data-nori={nori}
            onClick={() => setNote(`${name} sign-in is coming soon. Use email for now.`)}><BtnFace icon={<Icon />} label={`Continue with ${name}`} /></button>
        ),
      )}
      <div id="ax-soc-note" aria-live="polite">{note ? <Alert kind="note">{note}</Alert> : null}</div>
      <div className="ax-or">or</div>
    </div>
  );
};

const SOC = 'r3-btn r3-edge r3-btn--ghost ax-soc';

const nextQ = (next: string) => (next !== '/account' ? `?next=${encodeURIComponent(next)}` : '');

/* ---------- views ---------- */
export const SignInView: React.FC<{ next: string; oauth: OAuthAvailability; notice?: string; oauthError?: string }> = ({ next, oauth, notice, oauthError }) => {
  const [s, act] = useActionState(signInAction, { error: oauthError });
  const r = useReady();
  return (
    <Page>
      <Head title="Sign in to Anorix" />
      <Social oauth={oauth} next={next} />
      <form action={act} className="ax-fields" onInput={r.onInput} onChange={r.onChange} onSubmit={markAccountEntry}>
        <input type="hidden" name="next" value={next} />
        <Field label="Email" name="email" type="email" required autoComplete="email" placeholder="you@company.com" defaultValue={s.email} invalid={!!s.error} data-nori="au-email-in" />
        <PasswordField label="Password" name="password" required autoComplete="current-password" invalid={!!s.error} data-nori="au-pass-in"
          extra={<Link className="ax-link ax-forgot" href="/forgot-password" data-nori="au-forgot">Forgot password?</Link>} />
        {notice && !s.error ? <Alert kind="ok">{notice}</Alert> : null}
        {s.error ? <Alert>{s.error}</Alert> : null}
        <Submit label="Continue" busy="Signing in…" ready={r.ready} nori="au-go-in" />
      </form>
      <p className="ax-foot">New to Anorix? <AuthSwitchLink href={`/sign-up${nextQ(next)}`}>Create account</AuthSwitchLink></p>
    </Page>
  );
};

export const SignUpView: React.FC<{ next: string; oauth: OAuthAvailability }> = ({ next, oauth }) => {
  const [s, act] = useActionState(signUpAction, {});
  const r = useReady();
  return (
    <Page>
      <Head title="Create your Anorix account" />
      <Social oauth={oauth} next={next} />
      <form action={act} className="ax-fields" onInput={r.onInput} onChange={r.onChange} onSubmit={markAccountEntry}>
        <input type="hidden" name="next" value={next} />
        <Field label="Name" name="name" autoComplete="name" maxLength={80} placeholder="Your name" defaultValue={s.name} data-nori="au-name" />
        <Field label="Email" name="email" type="email" required autoComplete="email" placeholder="you@company.com" defaultValue={s.email} invalid={s.field === 'email'} data-nori="au-email-up" />
        <PasswordField label="Password" name="password" required minLength={8} maxLength={128} autoComplete="new-password" placeholder="8+ characters" invalid={s.field === 'password'} data-nori="au-pass-up" />
        <label className="ax-check" data-nori="au-terms">
          <input type="checkbox" name="terms" value="yes" required aria-invalid={s.field === 'terms' || undefined} />
          <span>I agree to the <Link className="ax-link" href="/terms" target="_blank">Terms</Link> and <Link className="ax-link" href="/privacy" target="_blank">Privacy policy</Link></span>
        </label>
        {s.error ? <Alert>{s.error}</Alert> : null}
        <Submit label="Create account" busy="Creating account…" ready={r.ready} nori="au-go-up" />
      </form>
      <p className="ax-foot">Already have an account? <AuthSwitchLink href={`/sign-in${nextQ(next)}`}>Sign in</AuthSwitchLink></p>
    </Page>
  );
};

export const ForgotPasswordView: React.FC = () => {
  const [s, act] = useActionState(requestPasswordResetAction, {});
  const r = useReady();
  return (
    <Page>
      <Head title="Reset your password">Enter the email you signed up with and I&apos;ll send a link to set a new one.</Head>
      <form action={act} className="ax-fields" onInput={r.onInput} onChange={r.onChange}>
        <Field label="Email" name="email" type="email" required autoComplete="email" placeholder="you@company.com" defaultValue={s.email} invalid={!!s.error} data-nori="au-email-reset" />
        {s.error ? <Alert>{s.error}</Alert> : null}
        {s.ok ? <Alert kind="ok">{s.ok}</Alert> : null}
        <Submit label="Send reset link" busy="Sending…" ready={r.ready} nori="au-go-reset" />
      </form>
      <p className="ax-foot">Remembered it? <Link className="ax-link" href="/sign-in">Back to sign in</Link></p>
    </Page>
  );
};

export const ResetPasswordView: React.FC<{ token: string }> = ({ token }) => {
  const [s, act] = useActionState(resetPasswordAction, token ? {} : { error: 'This reset link is missing its token. Request a new one.' });
  const r = useReady();
  return (
    <Page>
      <Head title="Set a new password">Pick a new password for your account. The link works once.</Head>
      <form action={act} className="ax-fields" onInput={r.onInput} onChange={r.onChange}>
        <input type="hidden" name="token" value={token} />
        <PasswordField label="New password" name="password" required minLength={8} maxLength={128} autoComplete="new-password" placeholder="8+ characters" invalid={s.field === 'password'} data-nori="au-pass-new" />
        <PasswordField label="Repeat new password" name="confirm" required minLength={8} maxLength={128} autoComplete="new-password" placeholder="Same password again" invalid={s.field === 'confirm'} data-nori="au-pass-again" />
        {s.error ? <Alert>{s.error}</Alert> : null}
        <Submit label="Save new password" busy="Saving…" ready={r.ready} nori="au-go-save" />
      </form>
      <p className="ax-foot">Link expired? <Link className="ax-link" href="/forgot-password">Request a new one</Link></p>
    </Page>
  );
};



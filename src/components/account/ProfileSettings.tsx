'use client';

import React, { useActionState, useEffect, useId, useRef, useState } from 'react';
import { Btn } from '@/components/v6/r3/ui';
import { SectionHead } from './EmptyState';
import { COUNTRIES } from '@/lib/payments/countries';
import { ThemeSwitch } from './theme';
import { AccountSelect } from './AccountSelect';
import { oauthSignInAction } from '@/lib/auth-actions';
import {
  changePasswordAction,
  requestAccountDeletionAction,
  saveNotificationsAction,
  saveAvatarAction,
  saveProfileAction,
  signOutAllDevicesAction,
  unlinkProviderAction,
  type AccountFormState,
} from '@/lib/account-actions';
import { cropResizeAvatar } from '@/lib/avatar-client';

export type NotificationPrefs = {
  orders?: boolean;
  invoices?: boolean;
  meetings?: boolean;
  inbox?: boolean;
};

export type ProfileSettingsData = {
  name: string | null;
  email: string;
  image: string | null;
  phone?: string | null;
  company?: string | null;
  country?: string | null;
  preferredCurrency?: string | null;
  notificationPrefs?: NotificationPrefs | null;
  theme?: 'glass' | 'frosted' | 'solid' | 'cream' | null;
  hasPassword: boolean;
  providers: string[];
  oauth?: { google: boolean; github: boolean };
  linkNotice?: string | null;
  deleteRequestedAt?: string | null;
};

const CURRENCIES = [
  { id: 'USD', label: 'USD — US dollar' },
  { id: 'EUR', label: 'EUR — Euro' },
  { id: 'GBP', label: 'GBP — British pound' },
  { id: 'AED', label: 'AED — UAE dirham' },
  { id: 'PKR', label: 'PKR — Pakistani rupee' },
  { id: 'CAD', label: 'CAD — Canadian dollar' },
  { id: 'AUD', label: 'AUD — Australian dollar' },
] as const;

const NOTES: { id: keyof NotificationPrefs; label: string; hint: string }[] = [
  { id: 'orders', label: 'Order updates', hint: 'Stage changes and when work is ready to review.' },
  { id: 'invoices', label: 'Invoices', hint: 'When a new invoice is sent, or one is marked paid.' },
  { id: 'meetings', label: 'Meetings', hint: 'Booking confirmations and reminders.' },
  { id: 'inbox', label: 'Inbox', hint: 'A note when a new message arrives from Anorix.' },
];

const PROVIDER_LABEL: Record<string, string> = { google: 'Google', github: 'GitHub' };

function initialOf(name: string | null, email: string) {
  const n = (name || email || '?').trim();
  return n.charAt(0).toUpperCase();
}

const FormNote: React.FC<{ state: AccountFormState }> = ({ state }) => {
  if (state.error) return <p className="cd-hint" role="alert">{state.error}</p>;
  if (state.ok) return <p className="cd-hint" role="status">{state.ok}</p>;
  return null;
};

const Toggle: React.FC<{ id: string; label: string; hint: string; on: boolean; onChange: (v: boolean) => void }> = ({
  id, label, hint, on, onChange,
}) => (
  <div className="cd-toggle">
    <div className="cd-toggle-copy">
      <label htmlFor={id}>{label}</label>
      <p>{hint}</p>
    </div>
    <button
      type="button"
      id={id}
      className={`cd-switch${on ? ' is-on' : ''}`}
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={() => onChange(!on)}
    >
      <span />
    </button>
  </div>
);

export const ProfileSettings: React.FC<{ data: ProfileSettingsData }> = ({ data }) => {
  const fileId = useId();
  const fileRef = useRef<HTMLInputElement>(null);
  const [name, setName] = useState(data.name || '');
  const [phone, setPhone] = useState(data.phone || '');
  const [company, setCompany] = useState(data.company || '');
  const [country, setCountry] = useState(data.country || '');
  const [currency, setCurrency] = useState(data.preferredCurrency || '');
  const [preview, setPreview] = useState<string | null>(data.image);
  const [notes, setNotes] = useState<NotificationPrefs>(data.notificationPrefs || {});
  const [profileState, saveProfile, profilePending] = useActionState(saveProfileAction, {});
  const [avatarState, saveAvatar, avatarPending] = useActionState(saveAvatarAction, {});
  const [avatarBusy, setAvatarBusy] = useState(false);
  const [noteState, saveNotes, notesPending] = useActionState(saveNotificationsAction, {});
  const [passwordState, changePassword, passwordPending] = useActionState(changePasswordAction, {});
  const [unlinkState, unlinkProvider, unlinkPending] = useActionState(unlinkProviderAction, {});
  const [deleteState, requestDelete, deletePending] = useActionState(requestAccountDeletionAction, {});
  const closeRequested = !!data.deleteRequestedAt || !!deleteState.ok;

  const linked = new Set(data.providers.map((p) => p.toLowerCase()));
  const shown = ['google', 'github'] as const;
  const oauth = data.oauth ?? { google: false, github: false };
  const canUnlink = data.hasPassword || linked.size > 1;

  useEffect(() => {
    setPreview(data.image);
  }, [data.image]);

  useEffect(() => {
    if (avatarState.error) setPreview(data.image);
    else if (avatarState.ok && 'image' in avatarState) setPreview(avatarState.image ?? null);
  }, [avatarState, data.image]);

  const runAvatar = (intent: string, image?: string) => {
    const fd = new FormData();
    fd.set('intent', intent);
    if (image) fd.set('image', image);
    saveAvatar(fd);
  };

  const onPick: React.ChangeEventHandler<HTMLInputElement> = (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setAvatarBusy(true);
    void cropResizeAvatar(file)
      .then((url) => {
        setPreview((prev) => {
          if (prev && prev.startsWith('blob:')) URL.revokeObjectURL(prev);
          return url;
        });
        runAvatar('upload', url);
      })
      .catch((err: unknown) => {
        setPreview(data.image);
        window.alert(err instanceof Error ? err.message : 'That photo could not be used.');
      })
      .finally(() => setAvatarBusy(false));
  };

  const onDelete: React.FormEventHandler<HTMLFormElement> = (e) => {
    if (closeRequested) {
      e.preventDefault();
      return;
    }
    if (!window.confirm('Close this account and remove access to the dashboard? This sends a request to Anorix. The account is not removed straight away.')) {
      e.preventDefault();
    }
  };

  return (
    <div className="cd-profile">
      <SectionHead title="Profile" lede="Your details, notifications and sign-in on this Anorix account." />

      <section className="cd-card ax-glass cd-form cd-form-wide" data-nori="cd-profile">
        <p className="cd-kicker">Personal</p>
        <div className="cd-avatar-edit">
          <div className="cd-avatar cd-avatar-lg" aria-hidden="true">
            {preview ? <img src={preview} alt="" /> : <span>{initialOf(name || data.name, data.email)}</span>}
          </div>
          <div className="cd-avatar-edit-copy">
            <input
              ref={fileRef}
              id={fileId}
              className="cd-sr"
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={onPick}
            />
            <div className="cd-avatar-actions">
              <Btn type="button" label={avatarBusy || avatarPending ? 'Saving photo…' : 'Upload photo'} variant="ghost" size="sm" onClick={() => fileRef.current?.click()} disabled={avatarBusy || avatarPending} />
              {linked.has('google') ? (
                <Btn type="button" label="Use Google photo" variant="ghost" size="sm" disabled={avatarBusy || avatarPending} onClick={() => runAvatar('google')} />
              ) : null}
              {linked.has('github') ? (
                <Btn type="button" label="Use GitHub photo" variant="ghost" size="sm" disabled={avatarBusy || avatarPending} onClick={() => runAvatar('github')} />
              ) : null}
              {preview ? (
                <Btn type="button" label="Remove photo" variant="ghost" size="sm" disabled={avatarBusy || avatarPending} onClick={() => runAvatar('remove')} />
              ) : null}
            </div>
            <FormNote state={avatarState} />
            <p className="cd-hint">PNG, JPG or WebP. The photo is cropped to a square and used on your account and the site header.</p>
          </div>
        </div>

        <form action={saveProfile}>
        <div className="cd-fields">
          <div className="ax-field">
            <div className="ax-label"><label htmlFor="cd-prof-name">Name</label></div>
            <input id="cd-prof-name" className="ax-input" name="name" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" />
          </div>
          <div className="ax-field">
            <div className="ax-label"><label htmlFor="cd-prof-email">Email</label></div>
            <input id="cd-prof-email" className="ax-input" name="email" type="email" value={data.email} readOnly aria-readonly="true" />
            <p className="cd-hint">Email is set on the account and cannot be edited here.</p>
          </div>
          <div className="ax-field">
            <div className="ax-label"><label htmlFor="cd-prof-phone">Phone</label></div>
            <input id="cd-prof-phone" className="ax-input" name="phone" type="tel" autoComplete="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Include a country code" />
          </div>
          <div className="ax-field">
            <div className="ax-label"><label htmlFor="cd-prof-company">Company</label></div>
            <input id="cd-prof-company" className="ax-input" name="company" autoComplete="organization" value={company} onChange={(e) => setCompany(e.target.value)} placeholder="Studio or company" />
          </div>
          <div className="ax-field">
            <div className="ax-label"><label id="cd-prof-country-label" htmlFor="cd-prof-country">Country</label></div>
            <AccountSelect
              id="cd-prof-country"
              name="country"
              value={country}
              onChange={setCountry}
              placeholder="Select a country"
              searchable
              searchPlaceholder="Search countries"
              aria-labelledby="cd-prof-country-label"
              options={[{ value: '', label: 'Select a country' }, ...COUNTRIES.map((c) => ({ value: c.code, label: c.name }))]}
            />
          </div>
          <div className="ax-field">
            <div className="ax-label"><label id="cd-prof-currency-label" htmlFor="cd-prof-currency">Preferred currency</label></div>
            <AccountSelect
              id="cd-prof-currency"
              name="currency"
              value={currency}
              onChange={setCurrency}
              placeholder="Select a currency"
              aria-labelledby="cd-prof-currency-label"
              options={[{ value: '', label: 'Select a currency' }, ...CURRENCIES.map((c) => ({ value: c.id, label: c.label }))]}
            />
          </div>
        </div>
        <FormNote state={profileState} />
        <Btn type="submit" label={profilePending ? 'Saving…' : 'Save profile'} variant="cream" size="sm" />
        </form>
      </section>

      <section className="cd-card ax-glass cd-form cd-form-wide" data-nori="cd-profile">
        <p className="cd-kicker">Appearance</p>
        <p className="cd-hint">How the dashboard looks on this device.</p>
        <ThemeSwitch />
      </section>

      <form className="cd-card ax-glass cd-form cd-form-wide" data-nori="cd-profile" action={saveNotes}>
        <p className="cd-kicker">Notifications</p>
        <p className="cd-hint">Choose which emails you would like to receive about work on this account.</p>
        <input type="hidden" name="prefs" value={JSON.stringify({
          orders: !!notes.orders,
          invoices: !!notes.invoices,
          meetings: !!notes.meetings,
          inbox: !!notes.inbox,
        })} />
        <div className="cd-toggles">
          {NOTES.map((n) => (
            <Toggle
              key={n.id}
              id={`cd-note-${n.id}`}
              label={n.label}
              hint={n.hint}
              on={!!notes[n.id]}
              onChange={(v) => setNotes((prev) => ({ ...prev, [n.id]: v }))}
            />
          ))}
        </div>
        <FormNote state={noteState} />
        <Btn type="submit" label={notesPending ? 'Saving…' : 'Save notifications'} variant="cream" size="sm" />
      </form>

      <section className="cd-card ax-glass cd-form cd-form-wide" data-nori="cd-profile">
        <p className="cd-kicker">Security</p>
        {data.hasPassword ? (
          <form className="cd-fields" action={changePassword} key={passwordState.ok || 'pw'}>
            <div className="ax-field cd-span-2">
              <div className="ax-label"><label htmlFor="cd-pw-current">Current password</label></div>
              <input id="cd-pw-current" className="ax-input" name="currentPassword" type="password" autoComplete="current-password" />
            </div>
            <div className="ax-field">
              <div className="ax-label"><label htmlFor="cd-pw-new">New password</label></div>
              <input id="cd-pw-new" className="ax-input" name="newPassword" type="password" autoComplete="new-password" />
            </div>
            <div className="ax-field">
              <div className="ax-label"><label htmlFor="cd-pw-confirm">Confirm new password</label></div>
              <input id="cd-pw-confirm" className="ax-input" name="confirmPassword" type="password" autoComplete="new-password" />
            </div>
            <div className="cd-span-2">
              <FormNote state={passwordState} />
              <Btn type="submit" label={passwordPending ? 'Updating…' : 'Update password'} variant="cream" size="sm" />
            </div>
          </form>
        ) : (
          <p className="cd-hint">This account signs in with a connected service, so there is no password to change.</p>
        )}

        <div className="cd-providers">
          <h2>Connected sign-ins</h2>
          {data.linkNotice ? <p className="cd-hint" role="alert">{data.linkNotice}</p> : null}
          <FormNote state={unlinkState} />
          <ul>
            {shown.map((id) => {
              const on = linked.has(id);
              const ready = oauth[id];
              return (
                <li key={id}>
                  <span>{PROVIDER_LABEL[id]}</span>
                  <span className="cd-provider-actions">
                    <span className={`cd-pill${on ? ' is-on' : ''}`}>{on ? 'Connected' : 'Not connected'}</span>
                    {on ? (
                      canUnlink ? (
                        <form action={unlinkProvider}>
                          <input type="hidden" name="provider" value={id} />
                          <Btn type="submit" label={unlinkPending ? 'Working…' : 'Disconnect'} variant="ghost" size="sm" />
                        </form>
                      ) : (
                        <span className="cd-hint">Add another sign-in before disconnecting this one.</span>
                      )
                    ) : ready ? (
                      <form action={oauthSignInAction}>
                        <input type="hidden" name="provider" value={id} />
                        <input type="hidden" name="next" value="/account/profile?link=ok" />
                        <Btn type="submit" label="Connect" variant="ghost" size="sm" />
                      </form>
                    ) : (
                      <span className="cd-hint">{PROVIDER_LABEL[id]} sign-in is not available right now.</span>
                    )}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="cd-security-actions">
          <form
            action={signOutAllDevicesAction}
            onSubmit={(e) => {
              if (!window.confirm('Sign out of this device? Other open sessions may stay signed in until they expire (up to 30 days).')) {
                e.preventDefault();
              }
            }}
          >
            <Btn type="submit" label="Sign out all devices" variant="ghost" size="sm" />
          </form>
        </div>
      </section>

      <section className="cd-card ax-glass cd-form cd-form-wide cd-danger" data-nori="cd-profile">
        <p className="cd-kicker">Danger zone</p>
        <p className="cd-hint">Close this account and remove access to the dashboard.</p>
        <form action={requestDelete} onSubmit={onDelete}>
          <Btn type="submit" label={closeRequested ? 'Close requested' : (deletePending ? 'Sending…' : 'Delete account')} variant="ghost" size="sm" className="cd-danger-btn" />
        </form>
        <FormNote state={deleteState} />
        {data.deleteRequestedAt && !deleteState.ok ? (
          <p className="cd-hint" role="status">A close request is already on file.</p>
        ) : null}
      </section>
    </div>
  );
};

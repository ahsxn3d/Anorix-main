
/**
 * Sends account emails through Resend (RESEND_API_KEY).
 * Sender: AUTH_EMAIL_FROM, else Resend's shared test sender (it only delivers to the
 * Resend account owner's own inbox until a domain such as anorix.dev is verified).
 * AUTH_EMAIL_DRY_RUN=1 (development only) prints the link to the server console instead of sending.
 */
const FROM = process.env.AUTH_EMAIL_FROM || 'Anorix <onboarding@resend.dev>';

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

export async function sendPasswordResetEmail(to: string, link: string): Promise<boolean> {
  if (process.env.NODE_ENV !== 'production' && process.env.AUTH_EMAIL_DRY_RUN === '1') {
    console.info('[auth] dry run, reset link for ' + to + ': ' + link);
    return true;
  }
  const key = process.env.RESEND_API_KEY;
  if (!key) {
    console.error('[auth] RESEND_API_KEY is missing, reset email not sent');
    return false;
  }
  const text = `Someone asked to reset the password for your Anorix account.\n\nSet a new password here (the link works once and expires in 1 hour):\n${link}\n\nIf this wasn't you, ignore this email. Your password stays the same.\n\nAnorix`;
  const html = `<div style="font-family:Inter,Arial,sans-serif;font-size:15px;line-height:1.6;color:#111">
<p>Someone asked to reset the password for your Anorix account.</p>
<p><a href="${esc(link)}" style="display:inline-block;padding:12px 22px;border-radius:999px;background:#051236;color:#fffde2;text-decoration:none;font-weight:600">Set a new password</a></p>
<p style="color:#555">The link works once and expires in 1 hour. If this wasn't you, ignore this email. Your password stays the same.</p>
<p>Anorix</p></div>`;
  try {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: FROM, to: [to], subject: 'Reset your Anorix password', text, html }),
    });
    if (!r.ok) console.error('[auth] Resend responded ' + r.status);
    return r.ok;
  } catch (e) {
    console.error('[auth] reset email failed', (e as Error).message);
    return false;
  }
}

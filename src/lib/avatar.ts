import authDb from '@/lib/auth-db';

/** Hard cap for a stored avatar (decoded bytes). The client aims for this size too. */
export const AVATAR_MAX_BYTES = 60 * 1024;

const DATA_URL = /^data:(image\/(?:webp|jpeg|jpg|png));base64,([A-Za-z0-9+/]+={0,2})$/i;

export function displayAvatarSrc(image: string | null | undefined, ver?: Date | number | string | null): string | null {
  if (!image) return null;
  if (image.startsWith('data:')) {
    const t = ver instanceof Date ? ver.getTime() : ver ?? '';
    return t ? `/api/account/avatar?v=${t}` : '/api/account/avatar';
  }
  return image;
}

/** Keep JWTs small: never put a data-URL photo in the session cookie. */
export function sessionPicture(image: string | null | undefined, ver?: Date | number | string | null): string | null {
  const src = displayAvatarSrc(image, ver);
  if (src && src.startsWith('data:')) return `/api/account/avatar`;
  return src;
}

export function parseAvatarDataUrl(raw: string): string | null {
  const m = raw.trim().match(DATA_URL);
  if (!m) return null;
  const mime = m[1].toLowerCase() === 'image/jpg' ? 'image/jpeg' : m[1].toLowerCase();
  let buf: Buffer;
  try {
    buf = Buffer.from(m[2], 'base64');
  } catch {
    return null;
  }
  if (!buf.length || buf.length > AVATAR_MAX_BYTES) return null;
  if (mime === 'image/webp' && !(buf.subarray(0, 4).toString('ascii') === 'RIFF' && buf.subarray(8, 12).toString('ascii') === 'WEBP')) return null;
  if (mime === 'image/png' && !isPng(buf)) return null;
  if (mime === 'image/jpeg' && !(buf[0] === 0xff && buf[1] === 0xd8)) return null;
  return `data:${mime};base64,${m[2]}`;
}

function isPng(buf: Buffer) {
  return buf.length >= 8
    && buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47
    && buf[4] === 0x0d && buf[5] === 0x0a && buf[6] === 0x1a && buf[7] === 0x0a;
}

function pictureFromIdToken(idToken?: string | null): string | null {
  if (!idToken) return null;
  try {
    const payload = idToken.split('.')[1];
    if (!payload) return null;
    const json = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as { picture?: unknown };
    return typeof json.picture === 'string' && json.picture.startsWith('https://') ? json.picture : null;
  } catch {
    return null;
  }
}

async function googleAccessToken(acc: {
  access_token: string | null;
  refresh_token: string | null;
  expires_at: number | null;
}): Promise<string | null> {
  const now = Math.floor(Date.now() / 1000);
  if (acc.access_token && acc.expires_at && acc.expires_at > now + 30) return acc.access_token;
  if (acc.access_token && !acc.expires_at) return acc.access_token;
  if (!acc.refresh_token) return acc.access_token;
  const id = process.env.AUTH_GOOGLE_ID || process.env.GOOGLE_CLIENT_ID;
  const secret = process.env.AUTH_GOOGLE_SECRET || process.env.GOOGLE_CLIENT_SECRET;
  if (!id || !secret) return acc.access_token;
  try {
    const r = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        client_id: id,
        client_secret: secret,
        refresh_token: acc.refresh_token,
        grant_type: 'refresh_token',
      }),
      cache: 'no-store',
    });
    if (!r.ok) return acc.access_token;
    const data = (await r.json()) as { access_token?: string };
    return typeof data.access_token === 'string' ? data.access_token : acc.access_token;
  } catch {
    return acc.access_token;
  }
}

/** Live photo URL for a linked provider. GitHub is public; Google uses the stored token or id_token picture. */
export async function providerAvatarUrl(customerId: string, provider: 'google' | 'github'): Promise<string | null> {
  const acc = await authDb.customerAccount.findFirst({
    where: { customerId, provider },
    orderBy: { updatedAt: 'desc' },
  });
  if (!acc) return null;
  if (provider === 'github') {
    const id = acc.providerAccountId?.trim();
    if (!id) return null;
    return `https://avatars.githubusercontent.com/u/${encodeURIComponent(id)}?s=256`;
  }
  const fromId = pictureFromIdToken(acc.id_token);
  if (fromId) return fromId;
  const token = await googleAccessToken(acc);
  if (!token) return null;
  try {
    const r = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
      headers: { Authorization: `Bearer ${token}` },
      cache: 'no-store',
    });
    if (!r.ok) return null;
    const data = (await r.json()) as { picture?: unknown };
    return typeof data.picture === 'string' && data.picture.startsWith('https://') ? data.picture : null;
  } catch {
    return null;
  }
}

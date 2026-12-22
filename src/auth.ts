import NextAuth, { CredentialsSignin } from 'next-auth';
import Google from 'next-auth/providers/google';
import GitHub from 'next-auth/providers/github';
import Credentials from 'next-auth/providers/credentials';
import bcrypt from 'bcryptjs';
import authDb from '@/lib/auth-db';
import { rateLimit } from '@/lib/rate-limit';
import { sessionPicture } from '@/lib/avatar';
import type { Account } from 'next-auth';

const GOOGLE_ID = process.env.AUTH_GOOGLE_ID || process.env.GOOGLE_CLIENT_ID;
const GOOGLE_SECRET = process.env.AUTH_GOOGLE_SECRET || process.env.GOOGLE_CLIENT_SECRET;

const GITHUB_ID = process.env.AUTH_GITHUB_ID;
const GITHUB_SECRET = process.env.AUTH_GITHUB_SECRET;

/** A provider is live only when both of its env vars exist. Buttons always show; missing ones explain themselves. */
export const googleEnabled = Boolean(GOOGLE_ID && GOOGLE_SECRET);
export const githubEnabled = Boolean(GITHUB_ID && GITHUB_SECRET);
export const oauthAvailability = () => ({ google: googleEnabled, github: githubEnabled });

/** GitHub can return an unverified email; only link accounts on a verified primary/listed address. */
async function githubVerified(token: string | undefined, email: string) {
  if (!token) return false;
  try {
    const r = await fetch('https://api.github.com/user/emails', { headers: { Authorization: `Bearer ${token}`, Accept: 'application/vnd.github+json', 'User-Agent': 'anorix-auth' } });
    if (!r.ok) return false;
    const list = (await r.json()) as { email: string; verified: boolean }[];
    return list.some((e) => e.verified && e.email.toLowerCase() === email);
  } catch {
    return false;
  }
}

class TooManyAttempts extends CredentialsSignin {
  code = 'rate_limited';
}

let dummy: string | undefined;
const dummyHash = () => (dummy ??= bcrypt.hashSync('not-a-real-password', 12));

export const normEmail = (v: unknown) => String(v ?? '').trim().toLowerCase();

function asString(v: unknown): string | undefined {
  return typeof v === 'string' && v ? v : undefined;
}

function oauthAccountFields(account: Account) {
  return {
    type: account.type,
    provider: account.provider,
    providerAccountId: account.providerAccountId,
    access_token: asString(account.access_token),
    ...(asString(account.refresh_token) ? { refresh_token: asString(account.refresh_token) } : {}),
    expires_at: typeof account.expires_at === 'number' ? account.expires_at : undefined,
    token_type: asString(account.token_type),
    scope: asString(account.scope),
    id_token: asString(account.id_token),
    session_state: asString(account.session_state),
  };
}

function sessionUpdateImage(session: unknown): { image?: string | null; name?: string | null } | null {
  if (!session || typeof session !== 'object') return null;
  const rec = session as { user?: { image?: string | null; name?: string | null }; image?: string | null; name?: string | null };
  return rec.user ?? rec;
}

export const { handlers, auth, signIn, signOut, unstable_update } = NextAuth({
  trustHost: true,
  session: { strategy: 'jwt', maxAge: 30 * 24 * 60 * 60 },
  pages: { signIn: '/sign-in', error: '/sign-in' },
  providers: [
    ...(googleEnabled ? [Google({ clientId: GOOGLE_ID, clientSecret: GOOGLE_SECRET })] : []),
    ...(githubEnabled ? [GitHub({ clientId: GITHUB_ID, clientSecret: GITHUB_SECRET })] : []),
    Credentials({
      credentials: { email: {}, password: {} },
      async authorize(raw) {
        const email = normEmail(raw?.email);
        const password = String(raw?.password ?? '');
        if (!email || !password) return null;
        if (!rateLimit('signin:' + email, 8, 10 * 60_000).ok) throw new TooManyAttempts();
        const c = await authDb.customer.findUnique({ where: { email } });
        if (!c?.passwordHash || c.disabled) {
          await bcrypt.compare(password, dummyHash()); // even out timing so unknown emails are not obvious
          return null;
        }
        if (!(await bcrypt.compare(password, c.passwordHash))) return null;
        return { id: c.id, email: c.email, name: c.name, image: sessionPicture(c.image, c.updatedAt) };
      },
    }),
  ],
  callbacks: {
    async signIn({ user, account, profile }) {
      const provider = account?.provider;
      if (!account || (provider !== 'google' && provider !== 'github')) return true;
      const email = normEmail(user.email);
      if (!email) return false;
      if (provider === 'google' && (profile as { email_verified?: boolean } | undefined)?.email_verified === false) return false;
      if (provider === 'github' && !(await githubVerified(account.access_token, email))) return false;
      // Already signed in: attach this provider to the current customer, don't open a second account.
      const session = await auth();
      const currentId = (session?.user as { id?: string } | undefined)?.id;
      if (currentId) {
        const me = await authDb.customer.findUnique({ where: { id: currentId } });
        if (!me || me.disabled) return '/account/profile?link=error';
        if (normEmail(me.email) !== email) return '/account/profile?link=email';
        const taken = await authDb.customerAccount.findUnique({
          where: { provider_providerAccountId: { provider, providerAccountId: account.providerAccountId } },
        });
        if (taken && taken.customerId !== me.id) return '/account/profile?link=taken';
        await authDb.customerAccount.upsert({
          where: { provider_providerAccountId: { provider, providerAccountId: account.providerAccountId } },
          update: oauthAccountFields(account),
          create: { customerId: me.id, ...oauthAccountFields(account) },
        });
        if (!me.image && user.image) {
          await authDb.customer.update({ where: { id: me.id }, data: { image: user.image } });
        }
        return true;
      }

      const existing = await authDb.customer.findUnique({ where: { email } });
      if (existing?.disabled) return false;
      const customer = existing
        ? await authDb.customer.update({
            where: { id: existing.id },
            data: {
              name: existing.name || user.name || undefined,
              image: existing.image || user.image || undefined,
              emailVerified: existing.emailVerified ?? new Date(),
              // An unverified password on this email may not belong to the provider's owner: drop it.
              ...(existing.emailVerified ? {} : { passwordHash: null }),
            },
          })
        : await authDb.customer.create({
            data: { email, name: user.name, image: user.image, provider, emailVerified: new Date() },
          });
      await authDb.customerAccount.upsert({
        where: { provider_providerAccountId: { provider, providerAccountId: account.providerAccountId } },
        update: oauthAccountFields(account),
        create: { customerId: customer.id, ...oauthAccountFields(account) },
      });
      return true;
    },
    async jwt({ token, user, trigger, session }) {
      if (user?.email) {
        const c = await authDb.customer.findUnique({
          where: { email: normEmail(user.email) },
          select: { id: true, image: true, name: true, updatedAt: true },
        });
        if (c) {
          token.cid = c.id;
          token.picture = sessionPicture(c.image, c.updatedAt);
          if (c.name) token.name = c.name;
        }
      } else if (trigger === 'update') {
        const src = sessionUpdateImage(session);
        if (src && 'image' in src) token.picture = src.image ?? null;
        if (src && typeof src.name === 'string') token.name = src.name;
      } else if (token.cid && token.picture === undefined) {
        const c = await authDb.customer.findUnique({
          where: { id: String(token.cid) },
          select: { image: true, name: true, updatedAt: true },
        });
        if (c) {
          token.picture = sessionPicture(c.image, c.updatedAt);
          if (c.name) token.name = c.name;
        } else {
          token.picture = null;
        }
      }
      if (typeof token.picture === 'string' && token.picture.startsWith('data:')) {
        token.picture = sessionPicture(token.picture);
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        if (token.cid) (session.user as { id?: string }).id = String(token.cid);
        session.user.image = (token.picture as string | null | undefined) ?? null;
        if (typeof token.name === 'string') session.user.name = token.name;
      }
      return session;
    },
  },
});

/** The signed-in client, or null. A client disabled from the studio side counts as signed out. */
export async function currentCustomer() {
  const s = await auth();
  const id = (s?.user as { id?: string } | undefined)?.id;
  if (!id) return null;
  const c = await authDb.customer.findUnique({ where: { id } });
  return c && !c.disabled ? c : null;
}

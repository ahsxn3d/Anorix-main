import { NextResponse } from 'next/server';
import { currentCustomer } from '@/auth';

export const dynamic = 'force-dynamic';

export async function GET() {
  const me = await currentCustomer();
  if (!me?.image) return new NextResponse(null, { status: 404 });

  if (me.image.startsWith('https://') || me.image.startsWith('http://')) {
    return NextResponse.redirect(me.image);
  }

  const m = me.image.trim().match(/^data:(image\/(?:webp|jpeg|jpg|png));base64,([A-Za-z0-9+/]+={0,2})$/i);
  if (!m) return new NextResponse(null, { status: 404 });
  const mime = m[1].toLowerCase() === 'image/jpg' ? 'image/jpeg' : m[1].toLowerCase();
  const buf = Buffer.from(m[2], 'base64');
  if (!buf.length) return new NextResponse(null, { status: 404 });

  return new NextResponse(buf, {
    headers: {
      'Content-Type': mime,
      'Cache-Control': 'private, no-store',
    },
  });
}

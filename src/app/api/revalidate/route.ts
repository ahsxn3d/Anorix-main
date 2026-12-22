import { revalidatePath, revalidateTag } from 'next/cache';
import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  const secret = req.headers.get('x-revalidate-secret') || req.nextUrl.searchParams.get('secret');
  const expected = process.env.REVALIDATE_SECRET;
  if (!expected || secret !== expected) {
    return NextResponse.json({ ok: false }, { status: 401 });
  }
  let paths: string[] = ['/'];
  let tags: string[] = [];
  try {
    const body = await req.json();
    if (Array.isArray(body?.paths) && body.paths.length) paths = body.paths.map(String);
    if (Array.isArray(body?.tags)) tags = body.tags.map(String);
  } catch {
    /* default paths */
  }
  for (const path of paths) revalidatePath(path);
  for (const tag of tags) revalidateTag(tag, "max");
  return NextResponse.json({ ok: true });
}

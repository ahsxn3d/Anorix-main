/** Center-crop to a square, then resize to 256px WebP (JPEG fallback) under ~60 KB. */
const MAX_BYTES = 60 * 1024;
const SIZE = 256;

function dataUrlBytes(url: string) {
  const b64 = url.split(',')[1] || '';
  const pad = (b64.match(/=+$/) || [''])[0].length;
  return Math.max(0, Math.floor((b64.length * 3) / 4) - pad);
}

export async function cropResizeAvatar(file: File): Promise<string> {
  if (!file.type.startsWith('image/') || file.type === 'image/svg+xml' || file.type === 'image/gif') {
    throw new Error('Please choose a PNG, JPG or WebP photo.');
  }
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    throw new Error('That image could not be read.');
  }
  const side = Math.min(bitmap.width, bitmap.height);
  if (!side) {
    bitmap.close();
    throw new Error('That image could not be read.');
  }
  const sx = Math.floor((bitmap.width - side) / 2);
  const sy = Math.floor((bitmap.height - side) / 2);
  const canvas = document.createElement('canvas');
  canvas.width = SIZE;
  canvas.height = SIZE;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    bitmap.close();
    throw new Error('Could not process that photo in this browser.');
  }
  ctx.drawImage(bitmap, sx, sy, side, side, 0, 0, SIZE, SIZE);
  bitmap.close();

  const encode = (type: string, quality: number) => canvas.toDataURL(type, quality);
  let mime = 'image/webp';
  let url = encode(mime, 0.86);
  if (!url.startsWith('data:image/webp')) {
    mime = 'image/jpeg';
    url = encode(mime, 0.86);
  }
  let quality = 0.86;
  while (dataUrlBytes(url) > MAX_BYTES && quality > 0.45) {
    quality -= 0.08;
    url = encode(mime, quality);
  }
  if (dataUrlBytes(url) > MAX_BYTES) {
    throw new Error('Please choose a simpler photo, or try a smaller one.');
  }
  return url;
}

/** Local-only demo client area. Never on in production deploys (Vercel sets VERCEL). */
export const devPreview = () =>
  !process.env.VERCEL && (process.env.NODE_ENV === 'development' || process.env.DEV_PREVIEW === 'true');

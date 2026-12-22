export type TemplateKit = {
  title: string;
  slug: string;
  description: string;
  stack: string[];
  image: string;
  priceUSD: number;
  checkoutUrl: string;
};

/**
 * Template and UI kit shop. Keep this list empty until a real kit is ready to sell.
 * No invented products.
 */
export const TEMPLATES: TemplateKit[] = [];

export function getTemplates() {
  return TEMPLATES;
}

export function getTemplate(slug: string) {
  return TEMPLATES.find((item) => item.slug === slug) ?? null;
}

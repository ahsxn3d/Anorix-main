export type { ServiceItem, HomeHero, SiteLink, PublicConfig } from './cms-types';
import type { ServiceItem, HomeHero, PublicConfig } from './cms-types';
import prisma from "@/lib/prisma";
import { DEMOS, demoProducts } from "@/data/demos";
import { isPlaceholderProject, studioProducts } from "@/data/studio-demos";
import { FAQ_FALLBACK } from "@/data/faqs";
import { getTemplate, getTemplates as fileTemplates, type TemplateKit } from "@/data/templates";
import type { DeploymentProduct, FAQItem } from "@/types";
import { TIERS, type Tier, type TierId } from "@/lib/pricing";
import { openLocalCms, parseJsonArray, useLocalCms } from "@/lib/cms-local";
import { getPlatform, PLATFORMS, type Platform } from "@/data/platforms";
import { publishedPosts, getPost, type BlogPost } from "@/data/posts";

export type SiteContentMap = Record<string, string>;

export const HERO_FALLBACK = {
  badge: "Solo developer · Websites, 3D & motion",
  headline: "Sites that feel",
  rotatingWords: ["alive", "effortless", "fast", "modern", "yours"],
  subline: "I design and build fast, custom websites with motion and 3D for founders and small teams. Remote, worldwide.",
  primaryCta: "Start a project",
  secondaryCta: "See the work",
  trust: ["Fixed quote before you pay", "You own the code", "Direct line to the developer"],
  footLeft: "Next.js · React · Three.js · GSAP",
  footCue: "Scroll",
  footRight: "Remote → worldwide",
};

export const SERVICES_FALLBACK: ServiceItem[] = [
  { title: "Marketing sites", description: "Landing pages and company sites with a clear story, sharp type and scroll motion that guides the eye.", points: ["Custom UI in code", "Next.js build", "SEO basics", "Analytics"] },
  { title: "Dashboards", description: "Client areas, admin panels and internal tools: forms, auth and a database, built to be used every day.", points: ["Auth & roles", "CMS / admin", "Forms + DB", "Clean UI states"] },
  { title: "Interactive 3D", description: "A live WebGL scene, product spin or motion piece that loads fast and holds 60fps on normal laptops.", points: ["Three.js / R3F", "WebGL & GLSL shaders", "GSAP motion", "Perf pass"] },
  { title: "Productized niche sites", description: "A fixed-price website package for one kind of business, with a clear scope and a set price.", points: ["Fixed price", "One niche", "Clear scope", "Launch-ready pages"] },
];

/** Real FAQ copy from src/data/faqs.ts, used when the CMS/database has nothing published. */
export { FAQ_FALLBACK };

export const CONFIG_FALLBACK: PublicConfig = {
  brandName: "Anorix",
  contactEmail: "ahsxn3d@gmail.com",
  whatsApp: "https://wa.me/923284992759",
  socialLinks: [
    { label: "Fiverr", url: "https://www.fiverr.com/ahsxn_dev" },
    { label: "Dribbble", url: "https://dribbble.com/ahsxn_dev" },
    { label: "X", url: "https://x.com/Ahsanwebdesign" },
  ],
  otherSites: [],
  portfolioUrl: "",
};

export const SEO_FALLBACK: Record<string, { title: string; description: string; ogImage?: string | null }> = {
  "/": {
    title: "Anorix — Custom Websites & 3D",
    description: "Anorix is the studio of Ahsan. Custom websites with motion and 3D.",
  },
  "/work": { title: "Work · Anorix", description: "Interactive Anorix demos: Orb Lab, Magic Lens, and Glass Studio." },
  "/demos/orb-lab": { title: "Orb Lab · Anorix", description: "An interactive 3D stage for the Anorix orb." },
  "/demos/magic-lens": { title: "Magic Lens · Anorix", description: "Drag a lens across a wireframe to reveal the finished page." },
  "/demos/glass-studio": { title: "Glass Studio · Anorix", description: "Switch brand systems and tune liquid glass on a live preview." },
  "/deployments": { title: "Work · Anorix", description: "Selected work by Ahsan. More of his own work will appear here as it is ready to show." },
  "/about": { title: "About · Anorix", description: "I'm Ahsan, a designer and developer. I design and build websites with motion and 3D." },
  "/pricing": { title: "Pricing · Anorix", description: "Standard, Pro and Premium packages, with custom scopes quoted on request." },
  "/faq": { title: "FAQ · Anorix", description: "Straight answers about process, pricing and delivery." },
  "/contact": { title: "Start a project · Anorix", description: "Tell me what you need and get a fixed quote before any payment." },
  "/platforms": { title: "Platforms · Anorix", description: "Products from the Anorix studio, listed when they are ready to show." },
  "/blog": { title: "Blog · Anorix", description: "Studio notes from Ahsan, published only when there is something worth writing." },
  "/templates": { title: "Templates · Anorix", description: "Landing-page and dashboard kits from the Anorix studio, sold when they are ready." },
  "/niches": { title: "Niche Sites · Anorix", description: "Fixed-price website packages for one niche, launching soon." },
  "/privacy": { title: "Privacy · Anorix", description: "Privacy commitments for anorix.dev and the Anorix studio." },
  "/terms": { title: "Terms · Anorix", description: "How a project works, in plain language." },
  "/security": { title: "Security · Anorix", description: "Security commitments for the Anorix site and future products." },
};

type Link = { label: string; url: string; visible?: boolean };

function asLinks(value: unknown): Link[] {
  const rows = Array.isArray(value) ? value : parseJsonArray(typeof value === "string" ? value : "[]").length ? [] : [];
  const raw = Array.isArray(value) ? value : (() => {
    if (typeof value === "string") {
      try { const p = JSON.parse(value); return Array.isArray(p) ? p : []; } catch { return []; }
    }
    return [];
  })();
  return raw
    .map((item) => {
      const row = item && typeof item === "object" ? (item as Record<string, unknown>) : {};
      return { label: String(row.label ?? ""), url: String(row.url ?? ""), visible: row.visible !== false };
    })
    .filter((item) => item.visible && item.label && item.url)
    .map(({ label, url }) => ({ label, url }));
}

/** Retired from the public site; the rows stay in the database but are never shown. */
const isRetiredProject = (p: { slug?: string | null; title?: string | null; coverImageUrl?: string | null; liveUrl?: string | null; demoUrl?: string | null }) =>
  /ustad/i.test(`${p.slug ?? ""} ${p.title ?? ""} ${p.coverImageUrl ?? ""}`)
  || /ysuriadesign-co|yogi suria \(alt\)/i.test(`${p.slug ?? ""} ${p.title ?? ""}`)
  || isPlaceholderProject(p);

function withStudioDemos(list: DeploymentProduct[]): DeploymentProduct[] {
  const demos = studioProducts();
  const rest = list.filter((p) => !isRetiredProject(p) && !demos.some((d) => d.slug === p.slug));
  return [...demos, ...rest];
}

function projectToProduct(row: {
  id: string;
  slug: string;
  title: string;
  summary: string;
  coverUrl: string | null;
  galleryUrls: unknown;
  tags: unknown;
  liveUrl: string | null;
  githubUrl: string | null;
  year: string | null;
  client: string | null;
  category: string;
  kind: string;
  badge: string | null;
  isFeatured: number | boolean;
  isPublished: number | boolean;
  displayOrder: number;
}): DeploymentProduct {
  const kind = row.kind === "concept" ? "Concept" : row.kind === "reference" ? "Demo" : (row.category || "project");
  const image = row.coverUrl || "";
  const tags = parseJsonArray(row.tags);
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    client: row.client || undefined,
    year: row.year || undefined,
    category: kind as DeploymentProduct["category"],
    badge: row.badge || undefined,
    shortDescription: row.summary,
    thumbnailUrl: image,
    coverImageUrl: image,
    demoUrl: row.liveUrl || undefined,
    liveUrl: row.liveUrl || undefined,
    githubUrl: row.githubUrl || undefined,
    tags,
    techStack: tags,
    isFeatured: Boolean(row.isFeatured),
    isPublished: Boolean(row.isPublished),
    displayOrder: row.displayOrder,
  } as DeploymentProduct;
}

function rowToTier(r: { id: string; name: string; fromUsd: number; weeks: string; pitch: string; includes: unknown; recommended?: number | boolean; ctaLabel?: string; currency?: string; billingPeriod?: string }): Tier | null {
  const ids: TierId[] = ["standard", "pro", "premium"];
  if (!ids.includes(r.id as TierId)) return null;
  return {
    id: r.id as TierId,
    name: r.name,
    from: r.fromUsd,
    weeks: r.weeks,
    pitch: r.pitch,
    includes: parseJsonArray(r.includes),
    recommended: Boolean(r.recommended),
    ctaLabel: r.ctaLabel || undefined,
  };
}

async function tryLocal<T>(fn: (db: ReturnType<typeof openLocalCms>) => T, fallback: T, treatEmptyAsFallback = false): Promise<T> {
  if (!useLocalCms()) return fallback;
  try {
    const db = openLocalCms();
    try {
      const value = fn(db);
      if (treatEmptyAsFallback && Array.isArray(value) && value.length === 0) return fallback;
      return value;
    } finally {
      db.close();
    }
  } catch {
    return fallback;
  }
}

async function tryPrisma<T>(fn: () => Promise<T>, fallback: T): Promise<T> {
  try {
    return await fn();
  } catch {
    return fallback;
  }
}

export async function getPublishedProjects(): Promise<DeploymentProduct[]> {
  if (useLocalCms()) {
    return tryLocal((db) => {
      const rows = db.prepare(
        `SELECT id, slug, title, summary, coverUrl, galleryUrls, tags, liveUrl, githubUrl, year, client, category, kind, badge, isFeatured, isPublished, displayOrder
         FROM Project WHERE isPublished = 1 ORDER BY displayOrder ASC`,
      ).all() as Parameters<typeof projectToProduct>[0][];
      return withStudioDemos(rows.map(projectToProduct));
    }, demoProducts(), false);
  }
  return tryPrisma(async () => {
    const rows = await prisma.project.findMany({ where: { isPublished: true }, orderBy: { displayOrder: "asc" } });
    const mapped = rows.map(projectToProduct);
    return rows.length ? withStudioDemos(mapped) : demoProducts();
  }, demoProducts());
}

export async function getProjectBySlug(slug: string): Promise<DeploymentProduct | null> {
  const fromFile = () => {
    const list = demoProducts();
    return list.find((item) => item.slug === slug) ?? null;
  };
  if (useLocalCms()) {
    try {
      const db = openLocalCms();
      try {
        const row = db.prepare(
          `SELECT id, slug, title, summary, coverUrl, galleryUrls, tags, liveUrl, githubUrl, year, client, category, kind, badge, isFeatured, isPublished, displayOrder
           FROM Project WHERE slug = ?`,
        ).get(slug) as Parameters<typeof projectToProduct>[0] | undefined;
        if (!row) return fromFile();
        if (!row.isPublished) return null;
        const product = projectToProduct(row);
        return isRetiredProject(product) ? null : product;
      } finally {
        db.close();
      }
    } catch {
      return fromFile();
    }
  }
  try {
    const row = await prisma.project.findUnique({ where: { slug } });
    if (!row) return fromFile();
    if (!row.isPublished) return null;
    const product = projectToProduct(row);
    return isRetiredProject(product) ? null : product;
  } catch {
    return fromFile();
  }
}

export async function getSiteContent(): Promise<SiteContentMap> {
  if (useLocalCms()) {
    return tryLocal((db) => {
      const rows = db.prepare("SELECT key, value FROM SiteContent").all() as { key: string; value: string }[];
      const map: SiteContentMap = {};
      for (const row of rows) map[row.key] = row.value;
      return map;
    }, {});
  }
  return tryPrisma(async () => {
    const rows = await prisma.siteContent.findMany();
    const map: SiteContentMap = {};
    for (const row of rows) map[row.key] = row.value;
    return map;
  }, {});
}

export async function getHomeHero(): Promise<HomeHero> {
  const content = await getSiteContent();
  let words = HERO_FALLBACK.rotatingWords;
  const raw = content["hero.rotatingWords"];
  if (raw) {
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length) words = parsed.map(String);
    } catch {
      const lines = raw.split("\n").map((line) => line.trim()).filter(Boolean);
      if (lines.length) words = lines;
    }
  }
  let trust = HERO_FALLBACK.trust;
  const trustRaw = content["hero.trust"];
  if (trustRaw) {
    try {
      const parsed = JSON.parse(trustRaw);
      if (Array.isArray(parsed) && parsed.length) trust = parsed.map(String);
    } catch {
      const lines = trustRaw.split("\n").map((line) => line.trim()).filter(Boolean);
      if (lines.length) trust = lines;
    }
  }
  return {
    badge: content["hero.badge"] || HERO_FALLBACK.badge,
    headline: content["hero.headline"] || HERO_FALLBACK.headline,
    rotatingWords: words,
    subline: content["hero.subline"] || HERO_FALLBACK.subline,
    primaryCta: content["hero.primaryCta"] || HERO_FALLBACK.primaryCta,
    secondaryCta: content["hero.secondaryCta"] || HERO_FALLBACK.secondaryCta,
    trust,
    footLeft: content["hero.footLeft"] || HERO_FALLBACK.footLeft,
    footCue: content["hero.footCue"] || HERO_FALLBACK.footCue,
    footRight: content["hero.footRight"] || HERO_FALLBACK.footRight,
  };
}

export async function getServices(): Promise<ServiceItem[]> {
  if (useLocalCms()) {
    return tryLocal((db) => {
      const rows = db.prepare(
        "SELECT title, description, points FROM SiteService WHERE visible = 1 ORDER BY displayOrder ASC",
      ).all() as { title: string; description: string; points: unknown }[];
      if (!rows.length) return SERVICES_FALLBACK;
      return alignServices(rows.map((row) => ({
        title: row.title,
        description: row.description,
        points: parseJsonArray(row.points),
      })));
    }, SERVICES_FALLBACK);
  }
  return tryPrisma(async () => {
    const rows = await prisma.siteService.findMany({ where: { visible: true }, orderBy: { displayOrder: "asc" } });
    if (!rows.length) return SERVICES_FALLBACK;
    return alignServices(rows.map((row) => ({
      title: row.title,
      description: row.description,
      points: parseJsonArray(row.points),
    })));
  }, SERVICES_FALLBACK);
}

export async function getTiers() {
  return readCmsTiers();
}

export async function readCmsTiers(): Promise<Tier[]> {
  if (useLocalCms()) {
    return tryLocal((db) => {
      const rows = db.prepare(
        "SELECT id, name, fromUsd, weeks, pitch, includes, recommended, ctaLabel FROM PricingPlan WHERE active = 1 AND id IN ('standard','pro','premium') ORDER BY sortOrder ASC",
      ).all() as Parameters<typeof rowToTier>[0][];
      const mapped = rows.map(rowToTier).filter((tier): tier is Tier => !!tier);
      return alignTiers(mapped.length ? mapped : TIERS);
    }, TIERS);
  }
  return tryPrisma(async () => {
    const rows = await prisma.pricingPlan.findMany({
      where: { active: true, id: { in: ["standard", "pro", "premium"] } },
      orderBy: { sortOrder: "asc" },
    });
    const mapped = rows.map(rowToTier).filter((tier): tier is Tier => !!tier);
    return alignTiers(mapped.length ? mapped : TIERS);
  }, TIERS);
}

function alignTiers(tiers: Tier[]): Tier[] {
  const weeks: Record<string, string> = { standard: "2 to 3 weeks", pro: "4 to 6 weeks", premium: "8+ weeks" };
  return tiers.map((tier) => {
    const includes = tier.includes
      .map((line) => line.replace(/Blender/gi, "Three.js / R3F"))
      .filter((line) => !/30 days/i.test(line));
    if (tier.id === "pro" && !includes.some((line) => /3D hero/i.test(line))) includes.push("One custom 3D hero scene");
    includes.push("30 days of complimentary post-launch support");
    return { ...tier, weeks: weeks[tier.id] || tier.weeks, includes };
  });
}

const UNVERIFIED_FAQ = /escrow|lighthouse|\b100%|guarantee|99\.\d+%|60\s?fps\s+(lock|guarantee)/i;

function honestFaqs(list: FAQItem[]): FAQItem[] {
  return list.filter((f) => !UNVERIFIED_FAQ.test(`${f.question} ${f.answer}`));
}

const TURNAROUND_COPY =
  "Standard sites usually take 2–3 weeks, Pro 4–6 weeks, and Premium 8+ weeks. The exact timeline is written into the quote before we start.";
const THREE_D_COPY =
  "Standard is a marketing or web build with no 3D. Pro, from $3,000, includes one custom 3D hero scene. Standalone or custom 3D experiences are scoped per project. Scenes are built with Three.js / R3F / WebGL and GLSL shaders. If you already have assets, I can optimize and integrate them.";
const SUPPORT_COPY =
  "Standard, Pro, and Premium each include 30 days of complimentary post-launch support.";
const PRICE_COPY =
  "Starting prices are on the pricing page: Standard from $1,000, Pro from $3,000, and Premium from $7,000. Those are starting points. After a short call you get one fixed price for your exact scope.";

function alignFaqs(list: FAQItem[]): FAQItem[] {
  return list.map((f) => {
    const q = f.question.toLowerCase();
    let answer = f.answer
      .replace(/\ba sixteen-year-old designer and developer\b/gi, "a designer and developer")
      .replace(/\bsixteen-year-old\b/gi, "")
      .replace(/\bsixteen year old\b/gi, "")
      .replace(/full 3D pipeline in-house using Blender[^.]*\./gi, "I build 3D with Three.js / R3F / WebGL and GLSL shaders.")
      .replace(/\bBlender\b/g, "Three.js / R3F");
    if (/turnaround|how long|timeline|how long does/.test(q)) answer = TURNAROUND_COPY;
    if (/3d model|3d pipeline|supply 3d|in-house/.test(q) || (/3d/.test(q) && /model|pipeline|blender|create/.test(q))) answer = THREE_D_COPY;
    if (/post-launch|warranty|support and warranty|support do you/.test(q)) answer = SUPPORT_COPY;
    if (/engagement rates|what does a site cost|standard project/.test(q) || (/rate|cost|price/.test(q) && /project|site|engagement/.test(q))) answer = PRICE_COPY;
    return { ...f, answer: answer.replace(/\s{2,}/g, " ").trim() };
  });
}

function alignServices(items: ServiceItem[]): ServiceItem[] {
  return items.map((s) => ({
    ...s,
    points: s.points.map((p) => {
      if (/design in figma/i.test(p)) return "Custom UI in code";
      if (/blender/i.test(p)) return "WebGL & GLSL shaders";
      return p;
    }),
  }));
}

function cleanSeoDescription(description: string) {
  return description
    .replace(/,?\s*a sixteen-year-old designer and developer/gi, "")
    .replace(/I'm Ahsan, a sixteen year old designer and developer\.\s*/gi, "I'm Ahsan. ")
    .replace(/\bsixteen-year-old\b/gi, "")
    .replace(/\bsixteen year old\b/gi, "")
    .replace(/\s{2,}/g, " ")
    .trim();
}

function rowToFaq(row: { id: string; category: string; question: string; answer: string; displayOrder?: number; isPublished?: number | boolean }): FAQItem {
  return {
    id: row.id,
    category: row.category,
    question: row.question,
    answer: row.answer,
    displayOrder: row.displayOrder ?? 0,
    isPublished: Boolean(row.isPublished ?? true),
  };
}

export async function getFaqs(): Promise<FAQItem[]> {
  const fallback = alignFaqs(honestFaqs(FAQ_FALLBACK));
  if (useLocalCms()) {
    return tryLocal((db) => {
      const rows = db.prepare(
        "SELECT id, category, question, answer, displayOrder, isPublished FROM FAQItem WHERE isPublished = 1 ORDER BY displayOrder ASC",
      ).all() as Parameters<typeof rowToFaq>[0][];
      const list = alignFaqs(honestFaqs(rows.map(rowToFaq)));
      return list.length ? list : fallback;
    }, fallback, true);
  }
  return tryPrisma(async () => {
    const raw = await prisma.fAQItem.findMany({
      where: { isPublished: true },
      orderBy: { displayOrder: "asc" },
    });
    const list = alignFaqs(honestFaqs(raw.map(rowToFaq)));
    return list.length ? list : fallback;
  }, fallback);
}

function portfolioUrlFromEnv() {
  return (process.env.NEXT_PUBLIC_PORTFOLIO_URL || process.env.PORTFOLIO_URL || "").trim();
}

export async function getSiteConfig(): Promise<PublicConfig> {
  if (useLocalCms()) {
    return tryLocal((db) => {
      const row = db.prepare(
        "SELECT brandName, contactEmail, whatsApp, socialLinks, otherSites FROM SiteConfig LIMIT 1",
      ).get() as { brandName: string; contactEmail: string; whatsApp: string; socialLinks: unknown; otherSites: unknown } | undefined;
      if (!row) return CONFIG_FALLBACK;
      const social = asLinks(row.socialLinks);
      const other = asLinks(row.otherSites);
      return {
        brandName: row.brandName || CONFIG_FALLBACK.brandName,
        contactEmail: row.contactEmail || CONFIG_FALLBACK.contactEmail,
        whatsApp: row.whatsApp || CONFIG_FALLBACK.whatsApp,
        socialLinks: social.length ? social : CONFIG_FALLBACK.socialLinks,
        otherSites: other,
        portfolioUrl: portfolioUrlFromEnv() || CONFIG_FALLBACK.portfolioUrl || "",
      };
    }, CONFIG_FALLBACK);
  }
  return tryPrisma(async () => {
    const row = await prisma.siteConfig.findFirst();
    if (!row) return CONFIG_FALLBACK;
    const social = asLinks(row.socialLinks);
    const other = asLinks(row.otherSites);
    return {
      brandName: row.brandName || CONFIG_FALLBACK.brandName,
      contactEmail: row.contactEmail || CONFIG_FALLBACK.contactEmail,
      whatsApp: (row as { whatsApp?: string }).whatsApp || CONFIG_FALLBACK.whatsApp,
      socialLinks: social.length ? social : CONFIG_FALLBACK.socialLinks,
      otherSites: other,
      portfolioUrl: portfolioUrlFromEnv() || CONFIG_FALLBACK.portfolioUrl || "",
    };
  }, CONFIG_FALLBACK);
}

function fileSeoFallback(pathName: string) {
  if (SEO_FALLBACK[pathName]) return SEO_FALLBACK[pathName];
  if (pathName.startsWith("/platforms/")) {
    const platform = getPlatform(pathName.slice("/platforms/".length));
    if (platform) return { title: `${platform.name} · Anorix`, description: platform.tagline };
  }
  if (pathName.startsWith("/blog/")) {
    const post = getPost(pathName.slice("/blog/".length));
    if (post) return { title: `${post.title} · Anorix`, description: post.description };
  }
  if (pathName.startsWith("/templates/")) {
    const item = getTemplate(pathName.slice("/templates/".length));
    if (item) return { title: `${item.title} · Anorix`, description: item.description };
  }
  return { title: "Anorix", description: "" };
}

/* ── Cortex-editable lists (local DB first, file fallback; mirrors getFaqs) ── */

type PostRow = { slug: string; title: string; description: string; date: string; published: number; body: string };
const rowToPost = (r: PostRow): BlogPost => ({
  slug: r.slug, title: r.title, description: r.description || "", date: r.date || "", published: Boolean(r.published),
  body: String(r.body || "").split(/\r?\n\s*\r?\n/).map((p) => p.trim()).filter(Boolean),
});

/** null = no DB rows (use the file); [] = DB has rows but none published. */
function localPosts(): BlogPost[] | null {
  try {
    const db = openLocalCms();
    try {
      const rows = db.prepare("SELECT slug, title, description, date, published, body FROM BlogPost ORDER BY date DESC").all() as PostRow[];
      return rows.length ? rows.map(rowToPost) : null;
    } finally { db.close(); }
  } catch { return null; }
}

export async function getBlogPosts(): Promise<BlogPost[]> {
  const local = useLocalCms() ? localPosts() : null;
  if (!local) return publishedPosts();
  return local.filter((p) => p.published);
}

export async function getBlogPost(slug: string) {
  const local = useLocalCms() ? localPosts() : null;
  if (!local) return getPost(slug);
  return local.find((p) => p.slug === slug && p.published) ?? null;
}

type TemplateRow = { title: string; slug: string; description: string; stack: unknown; image: string; priceUSD: number; checkoutUrl: string };
const rowToTemplate = (r: TemplateRow): TemplateKit => ({
  title: r.title, slug: r.slug, description: r.description || "", stack: parseJsonArray(r.stack), image: r.image || "", priceUSD: Number(r.priceUSD) || 0, checkoutUrl: r.checkoutUrl || "",
});

export async function getTemplatesCms(): Promise<TemplateKit[]> {
  return tryLocal((db) => {
    const all = db.prepare("SELECT title, slug, description, stack, image, priceUSD, checkoutUrl, published FROM TemplateKit ORDER BY sortOrder ASC, title ASC").all() as (TemplateRow & { published: number })[];
    if (!all.length) return fileTemplates();
    return all.filter((r) => r.published).map(rowToTemplate);
  }, fileTemplates());
}

export async function getTemplateCms(slug: string): Promise<TemplateKit | null> {
  const list = await getTemplatesCms();
  return list.find((t) => t.slug === slug) ?? null;
}

type PlatformCopyRow = { slug: string; name: string; tagline: string; status: string; summary: string; visible?: boolean };
function asVisible(value: unknown): boolean | undefined {
  if (value === undefined || value === null) return undefined;
  if (typeof value === "boolean") return value;
  if (typeof value === "number") return value !== 0;
  if (typeof value === "string") return value !== "0" && value.toLowerCase() !== "false";
  return Boolean(value);
}
function platformOverrides(): Map<string, PlatformCopyRow> {
  const map = new Map<string, PlatformCopyRow>();
  if (!useLocalCms()) return map;
  try {
    const db = openLocalCms();
    try {
      let rows: PlatformCopyRow[] = [];
      try {
        rows = db.prepare("SELECT slug, name, tagline, status, summary, visible FROM PlatformCopy").all() as unknown as PlatformCopyRow[];
      } catch {
        rows = db.prepare("SELECT slug, name, tagline, status, summary FROM PlatformCopy").all() as unknown as PlatformCopyRow[];
      }
      for (const r of rows) map.set(r.slug, { ...r, visible: asVisible(r.visible) });
    } finally { db.close(); }
  } catch { /* table not created yet: file copy */ }
  return map;
}
const applyCopy = (p: Platform, o?: PlatformCopyRow): Platform =>
  o ? { ...p, name: o.name || p.name, tagline: o.tagline || p.tagline, status: o.status || p.status, summary: o.summary || p.summary, visible: o.visible !== undefined ? o.visible : p.visible } : p;

export function visiblePlatforms(items: Platform[]): Platform[] {
  return items.filter((p) => p.visible === true);
}

export async function getPlatformsCms(): Promise<Platform[]> {
  const o = platformOverrides();
  return PLATFORMS.map((p) => applyCopy(p, o.get(p.slug)));
}

/** Alias used by the site and by Cortex. */
export const getPlatforms = getPlatformsCms;


export async function getPlatformCms(slug: string): Promise<Platform | null> {
  const p = getPlatform(slug);
  return p ? applyCopy(p, platformOverrides().get(slug)) : null;
}

export async function getPageSeo(pathName: string) {
  const fallback = fileSeoFallback(pathName);
  if (useLocalCms()) {
    return tryLocal((db) => {
      const row = db.prepare("SELECT title, description, ogImage FROM PageSeo WHERE path = ?").get(pathName) as
        | { title: string; description: string; ogImage: string | null }
        | undefined;
      if (!row) return fallback;
      return { title: row.title, description: cleanSeoDescription(row.description), ogImage: row.ogImage };
    }, fallback);
  }
  return tryPrisma(async () => {
    const row = await prisma.pageSeo.findUnique({ where: { path: pathName } });
    if (!row) return fallback;
    return { title: row.title, description: cleanSeoDescription(row.description), ogImage: row.ogImage };
  }, fallback);
}

export async function seoMetadata(pathName: string) {
  const seo = await getPageSeo(pathName);
  const description = cleanSeoDescription(seo.description);
  return {
    title: seo.title,
    description,
    openGraph: seo.ogImage ? { title: seo.title, description, images: [seo.ogImage] } : { title: seo.title, description },
    twitter: { card: "summary_large_image" as const, title: seo.title, description },
  };
}

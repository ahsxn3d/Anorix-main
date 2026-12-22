-- 003_schema_gap: bring the new Neon DB (anorix.dev, neondb) in line with prisma/schema.prisma.
-- Additions only: 5 new tables (Project, Media, PageSeo, SiteContent, SiteService) + indexes, 8 new columns
-- (ContactSubmission.sourcePage; PricingPlan.billingPeriod/ctaLabel/currency/recommended; SiteConfig.otherSites/socialLinks/whatsApp),
-- all nullable or with defaults, and column-default alignments to match the schema (no data changes).
-- Nothing is dropped: StudioMessage and StudioOrder stay. Generated with prisma migrate diff, applied in one transaction.

-- AlterTable
ALTER TABLE "AboutContent" ALTER COLUMN "avatarUrl" SET DEFAULT '',
ALTER COLUMN "location" SET DEFAULT '',
ALTER COLUMN "deploymentsDelivered" SET DEFAULT '',
ALTER COLUMN "clientSatisfaction" SET DEFAULT '';

-- AlterTable
ALTER TABLE "ContactSubmission" ADD COLUMN     "sourcePage" TEXT;

-- AlterTable
ALTER TABLE "DeploymentProduct" ALTER COLUMN "rating" DROP DEFAULT;

-- AlterTable
ALTER TABLE "Expense" ALTER COLUMN "updatedAt" DROP DEFAULT;

-- AlterTable
ALTER TABLE "FaqHeaderConfig" ALTER COLUMN "telemetry1Title" SET DEFAULT '',
ALTER COLUMN "telemetry1Sub" SET DEFAULT '';

-- AlterTable
ALTER TABLE "HeroContent" ALTER COLUMN "telemetryLatency" SET DEFAULT '',
ALTER COLUMN "telemetryUptime" SET DEFAULT '';

-- AlterTable
ALTER TABLE "PricingPlan" ADD COLUMN     "billingPeriod" TEXT NOT NULL DEFAULT 'one-off',
ADD COLUMN     "ctaLabel" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "currency" TEXT NOT NULL DEFAULT 'USD',
ADD COLUMN     "recommended" BOOLEAN NOT NULL DEFAULT false,
ALTER COLUMN "updatedAt" DROP DEFAULT;

-- AlterTable
ALTER TABLE "QuoteOption" ALTER COLUMN "updatedAt" DROP DEFAULT;

-- AlterTable
ALTER TABLE "QuoteRequest" ALTER COLUMN "updatedAt" DROP DEFAULT;

-- AlterTable
ALTER TABLE "SiteConfig" ADD COLUMN     "otherSites" JSONB,
ADD COLUMN     "socialLinks" JSONB,
ADD COLUMN     "whatsApp" TEXT NOT NULL DEFAULT '',
ALTER COLUMN "liveBadgeStatus" SET DEFAULT '',
ALTER COLUMN "pingLatency" SET DEFAULT '',
ALTER COLUMN "escrowCoverage" SET DEFAULT '',
ALTER COLUMN "contactEmail" SET DEFAULT '',
ALTER COLUMN "telegramHandle" SET DEFAULT '';

-- CreateTable
CREATE TABLE "Project" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "summary" TEXT NOT NULL,
    "body" TEXT,
    "coverUrl" TEXT,
    "galleryUrls" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "tags" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "liveUrl" TEXT,
    "githubUrl" TEXT,
    "year" TEXT,
    "client" TEXT,
    "category" TEXT NOT NULL DEFAULT 'project',
    "kind" TEXT NOT NULL DEFAULT 'project',
    "badge" TEXT,
    "isFeatured" BOOLEAN NOT NULL DEFAULT false,
    "isPublished" BOOLEAN NOT NULL DEFAULT false,
    "displayOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Project_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Media" (
    "id" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "pathname" TEXT NOT NULL,
    "filename" TEXT NOT NULL,
    "contentType" TEXT NOT NULL,
    "size" INTEGER NOT NULL DEFAULT 0,
    "alt" TEXT,
    "width" INTEGER,
    "height" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Media_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PageSeo" (
    "id" TEXT NOT NULL,
    "path" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "ogImage" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PageSeo_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SiteContent" (
    "id" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "value" TEXT NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SiteContent_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SiteService" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "points" TEXT[],
    "displayOrder" INTEGER NOT NULL DEFAULT 0,
    "visible" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SiteService_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Project_slug_key" ON "Project"("slug");

-- CreateIndex
CREATE INDEX "Project_isPublished_idx" ON "Project"("isPublished");

-- CreateIndex
CREATE INDEX "Project_isFeatured_idx" ON "Project"("isFeatured");

-- CreateIndex
CREATE INDEX "Project_displayOrder_idx" ON "Project"("displayOrder");

-- CreateIndex
CREATE INDEX "Media_createdAt_idx" ON "Media"("createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "PageSeo_path_key" ON "PageSeo"("path");

-- CreateIndex
CREATE UNIQUE INDEX "SiteContent_key_key" ON "SiteContent"("key");

-- CreateIndex
CREATE INDEX "SiteContent_key_idx" ON "SiteContent"("key");

-- CreateIndex
CREATE INDEX "SiteService_displayOrder_idx" ON "SiteService"("displayOrder");

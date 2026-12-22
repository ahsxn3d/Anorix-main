-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateTable
CREATE TABLE "SiteConfig" (
    "id" TEXT NOT NULL,
    "brandName" TEXT NOT NULL DEFAULT 'Anorix',
    "brandLogoText" TEXT NOT NULL DEFAULT 'ANORIX',
    "brandTagline" TEXT NOT NULL DEFAULT 'Digital Artist & Creative Technologist Studio',
    "liveBadgeStatus" TEXT NOT NULL DEFAULT '99.98% LIVE',
    "pingLatency" TEXT NOT NULL DEFAULT '4ms',
    "escrowCoverage" TEXT NOT NULL DEFAULT '100% ESCROW-PROTECTED',
    "contactEmail" TEXT NOT NULL DEFAULT 'hello@anorix.com',
    "telegramHandle" TEXT DEFAULT '@anorix',
    "discordHandle" TEXT DEFAULT 'anorix#0001',
    "githubUrl" TEXT DEFAULT 'https://github.com/anorix',
    "twitterUrl" TEXT DEFAULT 'https://twitter.com/anorix',
    "socialChannels" JSONB,
    "metaTitle" TEXT DEFAULT 'Anorix — Cybernetic Web Experiences & 3D Architect',
    "metaDescription" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SiteConfig_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "name" TEXT,
    "passwordHash" TEXT,
    "role" TEXT NOT NULL DEFAULT 'ADMIN',
    "avatarUrl" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DeploymentProduct" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "client" TEXT,
    "year" TEXT,
    "category" TEXT NOT NULL,
    "badge" TEXT,
    "shortDescription" TEXT NOT NULL,
    "fullDescription" TEXT,
    "thumbnailUrl" TEXT NOT NULL,
    "coverImageUrl" TEXT,
    "previewVideoUrl" TEXT,
    "demoUrl" TEXT NOT NULL,
    "githubUrl" TEXT,
    "liveUrl" TEXT,
    "rating" DOUBLE PRECISION DEFAULT 5.0,
    "usersCount" TEXT,
    "viewsCount" TEXT,
    "tags" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "techStack" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "features" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "fpsBenchmark" INTEGER DEFAULT 60,
    "auditScore" INTEGER DEFAULT 100,
    "status" TEXT NOT NULL DEFAULT 'Production',
    "isFeatured" BOOLEAN NOT NULL DEFAULT false,
    "isPublished" BOOLEAN NOT NULL DEFAULT true,
    "displayOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "DeploymentProduct_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ReviewItem" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "role" TEXT,
    "company" TEXT,
    "avatarUrl" TEXT,
    "comment" TEXT NOT NULL,
    "rating" INTEGER NOT NULL DEFAULT 5,
    "dateString" TEXT,
    "tags" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "isVerified" BOOLEAN NOT NULL DEFAULT true,
    "isApproved" BOOLEAN NOT NULL DEFAULT true,
    "isFeatured" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ReviewItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ContactSubmission" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "company" TEXT,
    "projectType" TEXT,
    "budget" TEXT,
    "timeline" TEXT,
    "message" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'NEW',
    "priority" TEXT NOT NULL DEFAULT 'NORMAL',
    "notes" TEXT,
    "internalNotes" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ContactSubmission_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "FaqHeaderConfig" (
    "id" TEXT NOT NULL,
    "badgeText" TEXT NOT NULL DEFAULT '[ CLEAR ANSWERS // ZERO AMBIGUITY ]',
    "pageTitle" TEXT NOT NULL DEFAULT 'FREQUENTLY ASKED QUESTIONS',
    "pageSubtitle" TEXT NOT NULL DEFAULT 'Straight talk on pricing, escrow milestones, WebGL performance, and production handoff.',
    "searchPlaceholder" TEXT NOT NULL DEFAULT 'Search escrow, stack, timelines, pricing...',
    "supportEmail" TEXT NOT NULL DEFAULT 'hello@anorent.com',
    "telemetry1Title" TEXT NOT NULL DEFAULT 'ESCROW PROTECTED',
    "telemetry1Sub" TEXT NOT NULL DEFAULT '100% Milestone-gated',
    "telemetry2Title" TEXT NOT NULL DEFAULT 'PERFORMANCE SLA',
    "telemetry2Sub" TEXT NOT NULL DEFAULT '60 FPS WebGL Target',
    "telemetry3Title" TEXT NOT NULL DEFAULT 'IP TRANSFERRED',
    "telemetry3Sub" TEXT NOT NULL DEFAULT 'Full Commercial License',
    "telemetry4Title" TEXT NOT NULL DEFAULT 'RESPONSE TIME',
    "telemetry4Sub" TEXT NOT NULL DEFAULT '< 4h Direct Comm',
    "categories" TEXT[] DEFAULT ARRAY['ALL', 'PRICING & ESCROW', 'TECH & SHADERS', 'DELIVERY TIMELINE', 'SUPPORT & SLA']::TEXT[],
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "FaqHeaderConfig_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "FAQItem" (
    "id" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "question" TEXT NOT NULL,
    "answer" TEXT NOT NULL,
    "helpfulCount" INTEGER NOT NULL DEFAULT 0,
    "displayOrder" INTEGER NOT NULL DEFAULT 0,
    "isPublished" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "FAQItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ProofMetricCard" (
    "id" TEXT NOT NULL,
    "cardKey" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "value" TEXT NOT NULL,
    "subtext" TEXT,
    "percentage" DOUBLE PRECISION,
    "slaTarget" TEXT,
    "displayOrder" INTEGER NOT NULL DEFAULT 0,
    "metricsJson" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ProofMetricCard_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "HeroContent" (
    "id" TEXT NOT NULL,
    "badgeText" TEXT NOT NULL DEFAULT '[ SOLO CREATIVE DEVELOPER & 3D ARTIST ]',
    "superTitle" TEXT,
    "headlineLine1" TEXT NOT NULL DEFAULT 'CYBERNETiC CRAFT',
    "headlineLine2" TEXT NOT NULL DEFAULT 'DiGiTAL REALMS',
    "headlineLine3" TEXT NOT NULL DEFAULT 'ENGiNEERED.',
    "mainHeading" TEXT,
    "mainTitle" TEXT,
    "highlightedWord" TEXT DEFAULT 'CRAFT',
    "bioSubtext" TEXT NOT NULL,
    "subheading" TEXT,
    "subtitle" TEXT,
    "highlightWords" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "primaryCtaLabel" TEXT NOT NULL DEFAULT 'START A PROJECT ↗',
    "primaryCtaText" TEXT,
    "primaryCtaRoute" TEXT NOT NULL DEFAULT 'contact',
    "primaryCtaUrl" TEXT,
    "secondaryCtaLabel" TEXT NOT NULL DEFAULT 'BROWSE DEPLOYMENTS',
    "secondaryCtaText" TEXT,
    "secondaryCtaRoute" TEXT NOT NULL DEFAULT 'deployments',
    "secondaryCtaUrl" TEXT,
    "telemetryStatus" TEXT NOT NULL DEFAULT 'ONLINE',
    "telemetryLatency" TEXT NOT NULL DEFAULT '4ms',
    "telemetryUptime" TEXT NOT NULL DEFAULT '99.98%',
    "pricingNoticeText" TEXT NOT NULL DEFAULT 'Custom builds starting at $1,000 // Fast turnaround',
    "particleModes" TEXT[] DEFAULT ARRAY['quantum', 'orbital', 'matrix']::TEXT[],
    "defaultParticleMode" TEXT NOT NULL DEFAULT 'quantum',
    "baseNodeCount" INTEGER NOT NULL DEFAULT 100,
    "targetFps" INTEGER NOT NULL DEFAULT 60,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "HeroContent_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "StoryStage" (
    "id" TEXT NOT NULL,
    "stageIndex" INTEGER NOT NULL,
    "phase" TEXT,
    "year" TEXT,
    "title" TEXT,
    "subtitle" TEXT,
    "description" TEXT NOT NULL,
    "highlightTag" TEXT,
    "stageBadge" TEXT,
    "headlineLine1" TEXT,
    "headlineLine2" TEXT,
    "specTag1Title" TEXT,
    "specTag1Sub" TEXT,
    "specTag2Title" TEXT,
    "specTag2Sub" TEXT,
    "specTag3Title" TEXT,
    "specTag3Sub" TEXT,
    "bulletPoint1" TEXT,
    "bulletPoint2" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "StoryStage_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ArchitectureNode" (
    "id" TEXT NOT NULL,
    "stageId" TEXT,
    "key" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "latency" TEXT NOT NULL,
    "summary" TEXT NOT NULL,
    "order" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ArchitectureNode_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EscrowPhase" (
    "id" TEXT NOT NULL,
    "stageId" TEXT,
    "phaseNumber" INTEGER NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "verificationCriteria" TEXT,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "allocationPercentage" INTEGER NOT NULL DEFAULT 25,
    "badgeText" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "EscrowPhase_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AboutContent" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL DEFAULT 'Anorix',
    "artistName" TEXT DEFAULT 'Ahsan',
    "role" TEXT NOT NULL DEFAULT 'Lead Creative Technologist & Full-Stack Architect',
    "tagline" TEXT DEFAULT 'Solo Creative Developer & 3D Artist',
    "handle" TEXT DEFAULT 'ahsxn.3d',
    "avatarUrl" TEXT DEFAULT 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80',
    "executiveBio" TEXT NOT NULL,
    "bio" TEXT,
    "location" TEXT NOT NULL DEFAULT 'Lahore, PK (UTC+5)',
    "locationTimezone" TEXT NOT NULL DEFAULT 'UTC+5 Active',
    "availabilityStatus" TEXT NOT NULL DEFAULT 'AVAILABLE FOR Q3/Q4 COMMISSIONS',
    "yearsActive" TEXT NOT NULL DEFAULT '3+ Years',
    "deploymentsDelivered" TEXT NOT NULL DEFAULT '12+',
    "clientSatisfaction" TEXT NOT NULL DEFAULT '100%',
    "techSkills" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "contactEmail" TEXT NOT NULL DEFAULT 'ahsxn3d@gmail.com',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AboutContent_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Customer" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "name" TEXT,
    "passwordHash" TEXT,
    "image" TEXT,
    "provider" TEXT NOT NULL DEFAULT 'email',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Customer_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CustomerOrder" (
    "id" TEXT NOT NULL,
    "customerId" TEXT NOT NULL,
    "packageTier" TEXT NOT NULL,
    "summary" TEXT NOT NULL,
    "amountCents" INTEGER NOT NULL,
    "currency" TEXT NOT NULL DEFAULT 'USD',
    "method" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'pending',
    "providerRef" TEXT,
    "testMode" BOOLEAN NOT NULL DEFAULT true,
    "projectStage" TEXT NOT NULL DEFAULT 'brief',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CustomerOrder_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Invoice" (
    "id" TEXT NOT NULL,
    "number" TEXT NOT NULL,
    "orderId" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'open',
    "issuedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "paidAt" TIMESTAMP(3),

    CONSTRAINT "Invoice_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Tip" (
    "id" TEXT NOT NULL,
    "amountCents" INTEGER NOT NULL,
    "name" TEXT,
    "message" TEXT,
    "method" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'pending',
    "testMode" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Tip_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE UNIQUE INDEX "DeploymentProduct_slug_key" ON "DeploymentProduct"("slug");

-- CreateIndex
CREATE INDEX "DeploymentProduct_category_idx" ON "DeploymentProduct"("category");

-- CreateIndex
CREATE INDEX "DeploymentProduct_isFeatured_idx" ON "DeploymentProduct"("isFeatured");

-- CreateIndex
CREATE INDEX "DeploymentProduct_isPublished_idx" ON "DeploymentProduct"("isPublished");

-- CreateIndex
CREATE INDEX "ReviewItem_isApproved_idx" ON "ReviewItem"("isApproved");

-- CreateIndex
CREATE INDEX "ReviewItem_isFeatured_idx" ON "ReviewItem"("isFeatured");

-- CreateIndex
CREATE INDEX "ContactSubmission_status_idx" ON "ContactSubmission"("status");

-- CreateIndex
CREATE INDEX "ContactSubmission_priority_idx" ON "ContactSubmission"("priority");

-- CreateIndex
CREATE INDEX "FAQItem_category_idx" ON "FAQItem"("category");

-- CreateIndex
CREATE INDEX "FAQItem_isPublished_idx" ON "FAQItem"("isPublished");

-- CreateIndex
CREATE UNIQUE INDEX "ProofMetricCard_cardKey_key" ON "ProofMetricCard"("cardKey");

-- CreateIndex
CREATE UNIQUE INDEX "StoryStage_stageIndex_key" ON "StoryStage"("stageIndex");

-- CreateIndex
CREATE UNIQUE INDEX "Customer_email_key" ON "Customer"("email");

-- CreateIndex
CREATE UNIQUE INDEX "Invoice_number_key" ON "Invoice"("number");

-- CreateIndex
CREATE UNIQUE INDEX "Invoice_orderId_key" ON "Invoice"("orderId");

-- AddForeignKey
ALTER TABLE "ArchitectureNode" ADD CONSTRAINT "ArchitectureNode_stageId_fkey" FOREIGN KEY ("stageId") REFERENCES "StoryStage"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EscrowPhase" ADD CONSTRAINT "EscrowPhase_stageId_fkey" FOREIGN KEY ("stageId") REFERENCES "StoryStage"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CustomerOrder" ADD CONSTRAINT "CustomerOrder_customerId_fkey" FOREIGN KEY ("customerId") REFERENCES "Customer"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Invoice" ADD CONSTRAINT "Invoice_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "CustomerOrder"("id") ON DELETE CASCADE ON UPDATE CASCADE;

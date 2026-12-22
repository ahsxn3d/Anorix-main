-- Custom quote builder: selectable options + inbound quote requests
CREATE TABLE IF NOT EXISTS "QuoteOption" (
    "id" TEXT NOT NULL,
    "group" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "priceCents" INTEGER,
    "affectsTime" BOOLEAN NOT NULL DEFAULT false,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "sort" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "QuoteOption_pkey" PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "QuoteOption_group_idx" ON "QuoteOption"("group");
CREATE INDEX IF NOT EXISTS "QuoteOption_active_idx" ON "QuoteOption"("active");
CREATE INDEX IF NOT EXISTS "QuoteOption_sort_idx" ON "QuoteOption"("sort");

CREATE TABLE IF NOT EXISTS "QuoteRequest" (
    "id" TEXT NOT NULL,
    "selections" JSONB NOT NULL,
    "ideaMode" TEXT NOT NULL DEFAULT 'merge',
    "ideaText" TEXT,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone" TEXT,
    "contactPref" TEXT,
    "company" TEXT,
    "budgetRange" TEXT,
    "timeline" TEXT,
    "referenceLinks" TEXT,
    "attachmentName" TEXT,
    "primaryGoal" TEXT,
    "contentReady" TEXT,
    "status" TEXT NOT NULL DEFAULT 'NEW',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "QuoteRequest_pkey" PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "QuoteRequest_status_idx" ON "QuoteRequest"("status");
CREATE INDEX IF NOT EXISTS "QuoteRequest_createdAt_idx" ON "QuoteRequest"("createdAt");
CREATE INDEX IF NOT EXISTS "QuoteRequest_email_idx" ON "QuoteRequest"("email");

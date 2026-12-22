-- 004_dashboard_wire: client dashboard profile fields, public order timeline step, and ProjectFile delivery records.
-- Target (when approved): Neon database "neondb" on host ep-shy-sun-bdw0dx9w.c-8.us-east-2.aws.neon.tech
-- (anorix.dev / endpoint ep-shy-sun-bdw0dx9w, region us-east-2, direct/non-pooler). Pooled host is
-- ep-shy-sun-bdw0dx9w-pooler.c-8.us-east-2.aws.neon.tech, same database name.
-- Additive only. Generated with prisma migrate diff --from-schema-datasource (live anorix.dev)
-- --to-schema-datamodel prisma/schema.prisma --script.
-- The raw diff also wanted to DROP leftover "StudioMessage" and "StudioOrder" tables; those DROP
-- statements were removed so those tables stay, same as 003_schema_gap.
-- NOT applied to any database. Apply only after Ahsan confirms this exact target and says yes.

BEGIN;
-- CreateEnum
CREATE TYPE "OrderTimelineStep" AS ENUM ('BRIEF_RECEIVED', 'QUOTE_INVOICE', 'PAID', 'IN_BUILD', 'REVIEW', 'DELIVERED');

-- AlterTable
ALTER TABLE "Customer" ADD COLUMN     "company" TEXT,
ADD COLUMN     "country" TEXT,
ADD COLUMN     "deleteRequestedAt" TIMESTAMP(3),
ADD COLUMN     "notificationPrefs" JSONB,
ADD COLUMN     "phone" TEXT,
ADD COLUMN     "preferredCurrency" TEXT,
ADD COLUMN     "theme" TEXT;

-- AlterTable
ALTER TABLE "CustomerOrder" ADD COLUMN     "timelineStep" "OrderTimelineStep" NOT NULL DEFAULT 'BRIEF_RECEIVED';

-- CreateTable
CREATE TABLE "ProjectFile" (
    "id" TEXT NOT NULL,
    "orderId" TEXT NOT NULL,
    "customerId" TEXT NOT NULL,
    "path" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "size" INTEGER NOT NULL DEFAULT 0,
    "url" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deliveredAt" TIMESTAMP(3),

    CONSTRAINT "ProjectFile_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "ProjectFile_orderId_idx" ON "ProjectFile"("orderId");

-- CreateIndex
CREATE INDEX "ProjectFile_customerId_idx" ON "ProjectFile"("customerId");

-- CreateIndex
CREATE INDEX "ProjectFile_customerId_path_idx" ON "ProjectFile"("customerId", "path");

-- AddForeignKey
ALTER TABLE "ProjectFile" ADD CONSTRAINT "ProjectFile_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "CustomerOrder"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProjectFile" ADD CONSTRAINT "ProjectFile_customerId_fkey" FOREIGN KEY ("customerId") REFERENCES "Customer"("id") ON DELETE CASCADE ON UPDATE CASCADE;

COMMIT;

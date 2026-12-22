-- 005_inbox_messages: client <-> studio messages for the account inbox.
-- Target (when approved): Neon database "neondb" on host ep-shy-sun-bdw0dx9w.c-8.us-east-2.aws.neon.tech
-- (anorix.dev / endpoint ep-shy-sun-bdw0dx9w, region us-east-2, direct/non-pooler). Pooled host is
-- ep-shy-sun-bdw0dx9w-pooler.c-8.us-east-2.aws.neon.tech, same database name.
-- Additive only: one new table, two indexes, one foreign key to "Customer". No existing table is altered,
-- nothing is dropped, nothing is rewritten, so there is no data-loss path.
-- Generated offline with: prisma migrate diff --from-schema-datamodel <schema at checkpoint-pre-inbox-wire>
-- --to-schema-datamodel prisma/schema.prisma --script (no database connection was made).
-- Needs "Customer" to exist already (manual-sql/001_customer_platform.sql).
-- NOT applied to any database. Apply only after Ahsan confirms this exact target and says yes.
-- Note: Prisma CLI reads .env (a different Neon endpoint), not .env.local. Do not run prisma against .env.

BEGIN;

-- CreateTable
CREATE TABLE "InboxMessage" (
    "id" TEXT NOT NULL,
    "customerId" TEXT NOT NULL,
    "threadKey" TEXT NOT NULL,
    "author" TEXT NOT NULL,
    "kind" TEXT NOT NULL DEFAULT 'message',
    "body" TEXT NOT NULL,
    "readByClientAt" TIMESTAMP(3),
    "readByStudioAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "InboxMessage_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "InboxMessage_customerId_threadKey_createdAt_idx" ON "InboxMessage"("customerId", "threadKey", "createdAt");

-- CreateIndex
CREATE INDEX "InboxMessage_author_readByStudioAt_idx" ON "InboxMessage"("author", "readByStudioAt");

-- AddForeignKey
ALTER TABLE "InboxMessage" ADD CONSTRAINT "InboxMessage_customerId_fkey" FOREIGN KEY ("customerId") REFERENCES "Customer"("id") ON DELETE CASCADE ON UPDATE CASCADE;

COMMIT;

-- client tracker, country, sign-in management
ALTER TABLE "Customer" ADD COLUMN "role" TEXT NOT NULL DEFAULT 'client';
ALTER TABLE "Customer" ADD COLUMN "disabled" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "Customer" ADD COLUMN "resetToken" TEXT;
ALTER TABLE "CustomerOrder" ADD COLUMN "track" TEXT NOT NULL DEFAULT 'pending';
ALTER TABLE "CustomerOrder" ADD COLUMN "country" TEXT;

CREATE TABLE "OrderEvent" (
    "id" TEXT NOT NULL,
    "orderId" TEXT NOT NULL,
    "kind" TEXT NOT NULL DEFAULT 'status',
    "status" TEXT,
    "body" TEXT,
    "author" TEXT NOT NULL DEFAULT 'studio',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "OrderEvent_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "OrderEvent_orderId_createdAt_idx" ON "OrderEvent"("orderId", "createdAt");
ALTER TABLE "OrderEvent" ADD CONSTRAINT "OrderEvent_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "CustomerOrder"("id") ON DELETE CASCADE ON UPDATE CASCADE;

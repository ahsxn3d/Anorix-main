-- fields the studio dashboard (anorent db) writes
ALTER TABLE "DeploymentProduct" ADD COLUMN "type" TEXT NOT NULL DEFAULT 'STUDIO_SERVICE';
ALTER TABLE "DeploymentProduct" ADD COLUMN "appLaunchUrl" TEXT;
ALTER TABLE "User" ADD COLUMN "image" TEXT;
ALTER TABLE "User" ADD COLUMN "companyName" TEXT;

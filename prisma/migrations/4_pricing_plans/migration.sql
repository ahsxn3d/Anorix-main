-- CreateTable
CREATE TABLE "PricingPlan" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "fromUsd" INTEGER NOT NULL,
    "weeks" TEXT NOT NULL,
    "pitch" TEXT NOT NULL,
    "includes" TEXT[],
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PricingPlan_pkey" PRIMARY KEY ("id")
);

-- Seed current TIERS so /pricing stays pixel-identical until edited
INSERT INTO "PricingPlan" ("id","name","fromUsd","weeks","pitch","includes","sortOrder","active","createdAt","updatedAt") VALUES
('standard','Standard',1000,'2 to 3 weeks','A sharp, fast site that says one thing well.',ARRAY['Up to 5 pages','Custom design, no templates','Scroll motion with GSAP + Lenis','Responsive down to 360px','Basic SEO and analytics setup','1 round of revisions per page'],0,true,CURRENT_TIMESTAMP,CURRENT_TIMESTAMP),
('pro','Pro',3000,'4 to 6 weeks','A full web app with a CMS you can run yourself.',ARRAY['Everything in Standard','Up to 12 pages or app screens','CMS or admin dashboard','Auth, forms and database','One live 3D hero scene','2 rounds of revisions'],1,true,CURRENT_TIMESTAMP,CURRENT_TIMESTAMP),
('premium','Premium',7000,'8+ weeks','Live 3D, custom systems and launch support.',ARRAY['Everything in Pro','Live WebGL / R3F scenes','Payments, accounts and dashboards','Custom integrations and APIs','Performance pass to 60fps','30 days of post-launch fixes'],2,true,CURRENT_TIMESTAMP,CURRENT_TIMESTAMP);
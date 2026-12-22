import { config } from 'dotenv';
config({ path: '.env.local' });
config();
/**
 * Seed QuoteOption rows from OPTIONS.md pack (null prices = quote on request).
 * Idempotent upsert by id. Run: npx tsx prisma/seed-quote-options.ts
 */
import { readFileSync } from 'fs';
import { join } from 'path';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

type SeedOpt = {
  id: string;
  group: string;
  label: string;
  description: string;
  priceCents: null;
  affectsTime: boolean;
  active: boolean;
  sort: number;
};

async function main() {
  const raw = readFileSync(join(__dirname, 'quote-options.json'), 'utf8');
  const options: SeedOpt[] = JSON.parse(raw);
  let n = 0;
  for (const o of options) {
    await prisma.quoteOption.upsert({
      where: { id: o.id },
      create: {
        id: o.id,
        group: o.group,
        label: o.label,
        description: o.description,
        priceCents: null,
        affectsTime: o.affectsTime,
        active: true,
        sort: o.sort,
      },
      update: {
        group: o.group,
        label: o.label,
        description: o.description,
        // keep existing priceCents / active / sort if already edited in dashboard
        affectsTime: o.affectsTime,
      },
    });
    n++;
  }
  console.log(`Seeded ${n} QuoteOption rows (prices left null).`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());

import { prisma } from "../server/db/client";

async function main() {
  await prisma.$executeRawUnsafe(`PRAGMA foreign_keys = ON;`);

  await prisma.$executeRawUnsafe(`
    CREATE TABLE IF NOT EXISTS "Festival" (
      "id" TEXT NOT NULL PRIMARY KEY,
      "source" TEXT NOT NULL,
      "externalId" TEXT NOT NULL,
      "title" TEXT NOT NULL,
      "slug" TEXT NOT NULL,
      "summary" TEXT,
      "description" TEXT,
      "region" TEXT NOT NULL,
      "subRegion" TEXT,
      "address" TEXT,
      "venueName" TEXT,
      "latitude" REAL NOT NULL,
      "longitude" REAL NOT NULL,
      "startDate" DATETIME NOT NULL,
      "endDate" DATETIME NOT NULL,
      "status" TEXT NOT NULL,
      "thumbnailUrl" TEXT,
      "homepageUrl" TEXT,
      "phone" TEXT,
      "isFree" BOOLEAN,
      "category" TEXT,
      "rawPayload" JSONB,
      "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      "updatedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
  `);

  await prisma.$executeRawUnsafe(`CREATE UNIQUE INDEX IF NOT EXISTS "Festival_slug_key" ON "Festival"("slug");`);
  await prisma.$executeRawUnsafe(
    `CREATE UNIQUE INDEX IF NOT EXISTS "Festival_source_externalId_key" ON "Festival"("source", "externalId");`,
  );
  await prisma.$executeRawUnsafe(`CREATE INDEX IF NOT EXISTS "Festival_region_idx" ON "Festival"("region");`);
  await prisma.$executeRawUnsafe(`CREATE INDEX IF NOT EXISTS "Festival_startDate_endDate_idx" ON "Festival"("startDate", "endDate");`);
  await prisma.$executeRawUnsafe(`CREATE INDEX IF NOT EXISTS "Festival_status_idx" ON "Festival"("status");`);

  await prisma.$executeRawUnsafe(`
    CREATE TABLE IF NOT EXISTS "FestivalTag" (
      "id" TEXT NOT NULL PRIMARY KEY,
      "festivalId" TEXT NOT NULL,
      "label" TEXT NOT NULL,
      "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      CONSTRAINT "FestivalTag_festivalId_fkey" FOREIGN KEY ("festivalId") REFERENCES "Festival" ("id") ON DELETE CASCADE ON UPDATE CASCADE
    );
  `);

  await prisma.$executeRawUnsafe(
    `CREATE UNIQUE INDEX IF NOT EXISTS "FestivalTag_festivalId_label_key" ON "FestivalTag"("festivalId", "label");`,
  );
  await prisma.$executeRawUnsafe(`CREATE INDEX IF NOT EXISTS "FestivalTag_label_idx" ON "FestivalTag"("label");`);

  console.log("Local SQLite schema is ready.");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

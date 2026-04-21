import { Prisma } from "@prisma/client";

import { getFestivalStatus } from "@/lib/festival/status";
import { prisma } from "@/server/db/client";
import { resolveFestivalProvider } from "@/server/providers/festival-provider";

function toUtcNoon(dateOnly: string) {
  const [year, month, day] = dateOnly.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day, 12, 0, 0));
}

async function main() {
  const provider = resolveFestivalProvider();
  const festivals = await provider.fetchFestivals();

  await prisma.festivalTag.deleteMany();
  await prisma.festival.deleteMany();

  for (const festival of festivals) {
    const startDate = toUtcNoon(festival.startDate);
    const endDate = toUtcNoon(festival.endDate);
    const status = getFestivalStatus(festival.startDate, festival.endDate);

    await prisma.festival.create({
      data: {
        source: festival.source,
        externalId: festival.externalId,
        title: festival.title,
        slug: festival.slug,
        summary: festival.summary,
        description: festival.description,
        region: festival.region,
        subRegion: festival.subRegion,
        address: festival.address,
        venueName: festival.venueName,
        latitude: festival.latitude,
        longitude: festival.longitude,
        startDate,
        endDate,
        status,
        thumbnailUrl: festival.thumbnailUrl,
        homepageUrl: festival.homepageUrl,
        phone: festival.phone,
        isFree: festival.isFree,
        category: festival.category,
        rawPayload: (festival.rawPayload ?? Prisma.JsonNull) as Prisma.InputJsonValue,
        tags: {
          create: festival.tags.map((label) => ({ label })),
        },
      },
    });
  }

  console.log(`Seeded ${festivals.length} festivals from ${provider.source} provider.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

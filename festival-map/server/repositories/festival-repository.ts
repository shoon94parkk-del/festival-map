import { prisma } from "@/server/db/client";

export async function listFestivalsFromRepository() {
  return prisma.festival.findMany({
    include: {
      tags: {
        orderBy: { label: "asc" },
      },
    },
  });
}

export async function findFestivalBySlug(slug: string) {
  return prisma.festival.findUnique({
    where: { slug },
    include: {
      tags: {
        orderBy: { label: "asc" },
      },
    },
  });
}

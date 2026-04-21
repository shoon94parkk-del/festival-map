import type { Festival, FestivalListFilters, FestivalListResponse } from "@/lib/festival/types";
import { applyFestivalFilters } from "@/lib/festival/filtering";
import { getFestivalStatus } from "@/lib/festival/status";
import { findFestivalBySlug, listFestivalsFromRepository } from "@/server/repositories/festival-repository";

function toDateOnlyString(value: Date) {
  return value.toISOString().slice(0, 10);
}

function mapFestivalRecord(record: Awaited<ReturnType<typeof listFestivalsFromRepository>>[number]): Festival {
  const startDate = toDateOnlyString(record.startDate);
  const endDate = toDateOnlyString(record.endDate);

  return {
    id: record.id,
    source: record.source,
    externalId: record.externalId,
    title: record.title,
    slug: record.slug,
    summary: record.summary,
    description: record.description,
    region: record.region,
    subRegion: record.subRegion,
    address: record.address,
    venueName: record.venueName,
    latitude: record.latitude,
    longitude: record.longitude,
    startDate,
    endDate,
    status: getFestivalStatus(startDate, endDate),
    thumbnailUrl: record.thumbnailUrl,
    homepageUrl: record.homepageUrl,
    phone: record.phone,
    isFree: record.isFree,
    category: record.category,
    rawPayload: record.rawPayload,
    tags: record.tags.map((tag) => tag.label),
    createdAt: record.createdAt.toISOString(),
    updatedAt: record.updatedAt.toISOString(),
  };
}

export async function listFestivals(filters: FestivalListFilters): Promise<FestivalListResponse> {
  const records = await listFestivalsFromRepository();
  const festivals = records.map(mapFestivalRecord);
  const filtered = applyFestivalFilters(festivals, filters);

  return {
    festivals: filtered,
    total: filtered.length,
    filtersApplied: filters,
    generatedAt: new Date().toISOString(),
  };
}

export async function getFestivalDetail(slug: string) {
  const record = await findFestivalBySlug(slug);
  return record ? mapFestivalRecord(record) : null;
}

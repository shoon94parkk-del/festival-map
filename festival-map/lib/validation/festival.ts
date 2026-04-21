import { z } from "zod";

import type { FestivalInput, FestivalListFilters } from "@/lib/festival/types";
import type { MapBounds } from "@/lib/map/types";

export const festivalSchema = z.object({
  id: z.string(),
  source: z.enum(["mock", "tourapi"]),
  externalId: z.string(),
  title: z.string(),
  slug: z.string(),
  summary: z.string().nullable(),
  description: z.string().nullable(),
  region: z.string(),
  subRegion: z.string().nullable(),
  address: z.string().nullable(),
  venueName: z.string().nullable(),
  latitude: z.number(),
  longitude: z.number(),
  startDate: z.string(),
  endDate: z.string(),
  status: z.enum(["ongoing", "upcoming", "ended"]),
  thumbnailUrl: z.string().nullable(),
  homepageUrl: z.string().nullable(),
  phone: z.string().nullable(),
  isFree: z.boolean().nullable(),
  category: z.string().nullable(),
  rawPayload: z.unknown().nullable(),
  tags: z.array(z.string()),
  createdAt: z.string().optional(),
  updatedAt: z.string().optional(),
});

export const festivalInputSchema = festivalSchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  status: true,
});

export const festivalListResponseSchema = z.object({
  festivals: z.array(festivalSchema),
  total: z.number().int().nonnegative(),
  filtersApplied: z.object({
    region: z.string().optional(),
    category: z.string().optional(),
    keyword: z.string().optional(),
    startDate: z.string().optional(),
    endDate: z.string().optional(),
    status: z.enum(["all", "ongoing", "upcoming", "ended"]),
    sort: z.enum(["startDateDesc", "endDateAsc", "titleAsc"]),
    syncWithMap: z.boolean(),
    bounds: z
      .object({
        northEastLat: z.number(),
        northEastLng: z.number(),
        southWestLat: z.number(),
        southWestLng: z.number(),
      })
      .optional(),
  }),
  generatedAt: z.string(),
});

export const festivalDetailResponseSchema = z.object({
  festival: festivalSchema,
});

const searchParamSchema = z
  .object({
    region: z.string().trim().min(1).optional(),
    category: z.string().trim().min(1).optional(),
    keyword: z.string().trim().max(100).optional(),
    startDate: z.iso.date().optional(),
    endDate: z.iso.date().optional(),
    status: z.enum(["all", "ongoing", "upcoming", "ended"]).default("all"),
    sort: z.enum(["startDateDesc", "endDateAsc", "titleAsc"]).default("startDateDesc"),
    syncMap: z
      .union([z.literal("true"), z.literal("false")])
      .optional()
      .transform((value) => value === "true"),
    northEastLat: z.coerce.number().optional(),
    northEastLng: z.coerce.number().optional(),
    southWestLat: z.coerce.number().optional(),
    southWestLng: z.coerce.number().optional(),
  })
  .superRefine((value, ctx) => {
    const boundValues = [value.northEastLat, value.northEastLng, value.southWestLat, value.southWestLng];
    const providedCount = boundValues.filter((bound) => typeof bound === "number").length;

    if (providedCount > 0 && providedCount < 4) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Map bounds must include all four coordinates.",
        path: ["northEastLat"],
      });
    }
  });

function flattenSearchParams(searchParams: Record<string, string | string[] | undefined>) {
  return Object.fromEntries(
    Object.entries(searchParams).map(([key, value]) => [key, Array.isArray(value) ? value[0] : value]),
  );
}

export function parseFestivalListFilters(
  searchParams: Record<string, string | string[] | undefined>,
): FestivalListFilters {
  const parsed = searchParamSchema.parse(flattenSearchParams(searchParams));

  const bounds: MapBounds | undefined =
    typeof parsed.northEastLat === "number" &&
    typeof parsed.northEastLng === "number" &&
    typeof parsed.southWestLat === "number" &&
    typeof parsed.southWestLng === "number"
      ? {
          northEastLat: parsed.northEastLat,
          northEastLng: parsed.northEastLng,
          southWestLat: parsed.southWestLat,
          southWestLng: parsed.southWestLng,
        }
      : undefined;

  return {
    region: parsed.region,
    category: parsed.category,
    keyword: parsed.keyword,
    startDate: parsed.startDate,
    endDate: parsed.endDate,
    status: parsed.status,
    sort: parsed.sort,
    syncWithMap: parsed.syncMap ?? false,
    bounds,
  };
}

export function serializeFestivalListFilters(filters: FestivalListFilters) {
  const searchParams = new URLSearchParams();

  if (filters.region) {
    searchParams.set("region", filters.region);
  }

  if (filters.category) {
    searchParams.set("category", filters.category);
  }

  if (filters.keyword) {
    searchParams.set("keyword", filters.keyword);
  }

  if (filters.startDate) {
    searchParams.set("startDate", filters.startDate);
  }

  if (filters.endDate) {
    searchParams.set("endDate", filters.endDate);
  }

  if (filters.status !== "all") {
    searchParams.set("status", filters.status);
  }

  if (filters.sort !== "startDateDesc") {
    searchParams.set("sort", filters.sort);
  }

  if (filters.syncWithMap) {
    searchParams.set("syncMap", "true");
  }

  if (filters.syncWithMap && filters.bounds) {
    searchParams.set("northEastLat", String(filters.bounds.northEastLat));
    searchParams.set("northEastLng", String(filters.bounds.northEastLng));
    searchParams.set("southWestLat", String(filters.bounds.southWestLat));
    searchParams.set("southWestLng", String(filters.bounds.southWestLng));
  }

  return searchParams;
}

export function validateFestivalInput(input: FestivalInput) {
  return festivalInputSchema.parse(input);
}

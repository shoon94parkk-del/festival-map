import type { MapBounds } from "@/lib/map/types";

export type FestivalStatus = "ongoing" | "upcoming" | "ended";
export type FestivalStatusFilter = "all" | FestivalStatus;
export type FestivalSortOption = "startDateDesc" | "endDateAsc" | "titleAsc";
export type FestivalSource = "mock" | "tourapi";

export type Festival = {
  id: string;
  source: FestivalSource;
  externalId: string;
  title: string;
  slug: string;
  summary: string | null;
  description: string | null;
  region: string;
  subRegion: string | null;
  address: string | null;
  venueName: string | null;
  latitude: number;
  longitude: number;
  startDate: string;
  endDate: string;
  status: FestivalStatus;
  thumbnailUrl: string | null;
  homepageUrl: string | null;
  phone: string | null;
  isFree: boolean | null;
  category: string | null;
  rawPayload: unknown;
  tags: string[];
  createdAt?: string;
  updatedAt?: string;
};

export type FestivalInput = Omit<Festival, "id" | "createdAt" | "updatedAt" | "status"> & {
  status?: FestivalStatus;
};

export type FestivalListFilters = {
  region?: string;
  category?: string;
  keyword?: string;
  startDate?: string;
  endDate?: string;
  status: FestivalStatusFilter;
  sort: FestivalSortOption;
  syncWithMap: boolean;
  bounds?: MapBounds;
};

export type FestivalListResponse = {
  festivals: Festival[];
  total: number;
  filtersApplied: FestivalListFilters;
  generatedAt: string;
};

export type FestivalDetailResponse = {
  festival: Festival;
};

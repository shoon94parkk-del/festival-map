import { compareAsc, compareDesc, endOfDay, isAfter, isBefore, parseISO, startOfDay } from "date-fns";

import { getFestivalStatus } from "@/lib/festival/status";
import type { Festival, FestivalListFilters, FestivalSortOption, FestivalStatusFilter } from "@/lib/festival/types";
import type { MapBounds } from "@/lib/map/types";

export function filterFestivalsByStatus(
  festivals: Festival[],
  status: FestivalStatusFilter,
  today: Date = new Date(),
) {
  if (status === "all") {
    return festivals;
  }

  return festivals.filter((festival) => getFestivalStatus(festival.startDate, festival.endDate, today) === status);
}

export function filterFestivalsByKeyword(festivals: Festival[], keyword?: string) {
  if (!keyword?.trim()) {
    return festivals;
  }

  const normalizedKeyword = keyword.trim().toLowerCase();

  return festivals.filter((festival) =>
    [
      festival.title,
      festival.summary,
      festival.description,
      festival.region,
      festival.subRegion,
      festival.address,
      festival.category,
      festival.tags.join(" "),
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase()
      .includes(normalizedKeyword),
  );
}

export function filterFestivalsByRegion(festivals: Festival[], region?: string) {
  if (!region) {
    return festivals;
  }

  return festivals.filter((festival) => festival.region === region);
}

export function filterFestivalsByCategory(festivals: Festival[], category?: string) {
  if (!category) {
    return festivals;
  }

  return festivals.filter((festival) => festival.category === category);
}

export function filterFestivalsByDateRange(festivals: Festival[], startDate?: string, endDate?: string) {
  if (!startDate && !endDate) {
    return festivals;
  }

  const rangeStart = startDate ? startOfDay(parseISO(startDate)) : null;
  const rangeEnd = endDate ? endOfDay(parseISO(endDate)) : null;

  return festivals.filter((festival) => {
    const festivalStart = startOfDay(parseISO(festival.startDate));
    const festivalEnd = endOfDay(parseISO(festival.endDate));

    if (rangeStart && isBefore(festivalEnd, rangeStart)) {
      return false;
    }

    if (rangeEnd && isAfter(festivalStart, rangeEnd)) {
      return false;
    }

    return true;
  });
}

export function filterFestivalsByMapBounds(festivals: Festival[], bounds?: MapBounds) {
  if (!bounds) {
    return festivals;
  }

  return festivals.filter(
    (festival) =>
      festival.latitude <= bounds.northEastLat &&
      festival.latitude >= bounds.southWestLat &&
      festival.longitude <= bounds.northEastLng &&
      festival.longitude >= bounds.southWestLng,
  );
}

export function sortFestivals(festivals: Festival[], sort: FestivalSortOption) {
  return [...festivals].sort((left, right) => {
    if (sort === "titleAsc") {
      return left.title.localeCompare(right.title, "ko");
    }

    if (sort === "endDateAsc") {
      const endCompare = compareAsc(parseISO(left.endDate), parseISO(right.endDate));
      return endCompare === 0 ? left.title.localeCompare(right.title, "ko") : endCompare;
    }

    const startCompare = compareDesc(parseISO(left.startDate), parseISO(right.startDate));
    return startCompare === 0 ? left.title.localeCompare(right.title, "ko") : startCompare;
  });
}

export function applyFestivalFilters(festivals: Festival[], filters: FestivalListFilters) {
  return sortFestivals(
    filterFestivalsByMapBounds(
      filterFestivalsByDateRange(
        filterFestivalsByCategory(
          filterFestivalsByRegion(
            filterFestivalsByKeyword(filterFestivalsByStatus(festivals, filters.status), filters.keyword),
            filters.region,
          ),
          filters.category,
        ),
        filters.startDate,
        filters.endDate,
      ),
      filters.syncWithMap ? filters.bounds : undefined,
    ),
    filters.sort,
  );
}

import { endOfDay, isAfter, isBefore, parseISO, startOfDay } from "date-fns";

import type { FestivalStatus } from "@/lib/festival/types";

export function getFestivalStatus(
  startDate: string,
  endDate: string,
  today: Date = new Date(),
): FestivalStatus {
  const start = startOfDay(parseISO(startDate));
  const end = endOfDay(parseISO(endDate));
  const current = today;

  if (isBefore(current, start)) {
    return "upcoming";
  }

  if (isAfter(current, end)) {
    return "ended";
  }

  return "ongoing";
}

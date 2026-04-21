import { differenceInCalendarDays, endOfDay, format, parseISO, startOfDay } from "date-fns";
import { ko } from "date-fns/locale";

import { STATUS_LABELS } from "@/lib/festival/constants";
import type { Festival, FestivalStatus } from "@/lib/festival/types";

export function formatFestivalDateRange(startDate: string, endDate: string) {
  return `${format(parseISO(startDate), "yyyy.MM.dd", { locale: ko })} - ${format(
    parseISO(endDate),
    "yyyy.MM.dd",
    { locale: ko },
  )}`;
}

export function getFestivalStatusLabel(status: FestivalStatus) {
  return STATUS_LABELS[status];
}

export function getFestivalLocationLabel(festival: Festival) {
  return festival.subRegion ? `${festival.region} · ${festival.subRegion}` : festival.region;
}

export function getFestivalDdayLabel(festival: Festival, today: Date = new Date()) {
  const current = startOfDay(today);
  const start = startOfDay(parseISO(festival.startDate));

  if (festival.status === "upcoming") {
    const days = differenceInCalendarDays(start, current);
    return days <= 0 ? "오늘 시작" : `D-${days}`;
  }

  if (festival.status === "ongoing") {
    const days = differenceInCalendarDays(endOfDay(parseISO(festival.endDate)), endOfDay(today));
    return days <= 0 ? "오늘 종료" : `${days}일 남음`;
  }

  return "종료됨";
}

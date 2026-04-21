"use client";

import { useDeferredValue, useEffect, useState, useTransition } from "react";
import { MapPinned, PanelsTopLeft, X } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";

import { FestivalList } from "@/components/festival/festival-list";
import { FilterBar } from "@/components/filters/filter-bar";
import { FestivalMap } from "@/components/map/festival-map";
import { Button } from "@/components/ui/button";
import type { FestivalListFilters, FestivalListResponse } from "@/lib/festival/types";
import type { MapBounds } from "@/lib/map/types";
import { festivalListResponseSchema, serializeFestivalListFilters } from "@/lib/validation/festival";
import { cn } from "@/lib/utils";

type FestivalHomeClientProps = {
  initialFilters: FestivalListFilters;
  initialData: FestivalListResponse;
};

async function fetchFestivals(filters: FestivalListFilters) {
  const searchParams = serializeFestivalListFilters(filters);
  const queryString = searchParams.toString();
  const response = await fetch(`/api/festivals${queryString ? `?${queryString}` : ""}`, {
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error("축제 데이터를 다시 불러오는 중 문제가 발생했습니다.");
  }

  const payload = await response.json();
  return festivalListResponseSchema.parse(payload);
}

export function FestivalHomeClient({ initialFilters, initialData }: FestivalHomeClientProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [filters, setFilters] = useState<FestivalListFilters>(initialFilters);
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null);
  const [mapBounds, setMapBounds] = useState<MapBounds | undefined>(initialFilters.bounds);
  const [isPending, startTransition] = useTransition();
  const [isListOpen, setIsListOpen] = useState(true);
  const [mapRefitNonce, setMapRefitNonce] = useState(0);
  const deferredKeyword = useDeferredValue(filters.keyword);

  const effectiveFilters: FestivalListFilters = {
    ...filters,
    keyword: deferredKeyword,
    bounds: filters.syncWithMap ? mapBounds : undefined,
  };

  const festivalQuery = useQuery({
    queryKey: ["festivals", effectiveFilters],
    queryFn: () => fetchFestivals(effectiveFilters),
    initialData,
  });

  const festivals = festivalQuery.data.festivals;
  const activeSelectedSlug =
    selectedSlug && festivals.some((festival) => festival.slug === selectedSlug) ? selectedSlug : null;
  const ongoingCount = festivals.filter((festival) => festival.status === "ongoing").length;
  const upcomingCount = festivals.filter((festival) => festival.status === "upcoming").length;

  useEffect(() => {
    const searchParams = serializeFestivalListFilters({
      ...filters,
      keyword: deferredKeyword,
      bounds: undefined,
    });
    const queryString = searchParams.toString();

    startTransition(() => {
      router.replace(queryString ? `${pathname}?${queryString}` : pathname, { scroll: false });
    });
  }, [deferredKeyword, filters, pathname, router]);

  const fitKey = `${filters.region ?? ""}|${filters.category ?? ""}|${deferredKeyword ?? ""}|${filters.startDate ?? ""}|${filters.endDate ?? ""}|${filters.status}|${filters.sort}|${mapRefitNonce}`;

  function updateFilter<Key extends keyof FestivalListFilters>(key: Key, value: FestivalListFilters[Key]) {
    setFilters((current) => ({
      ...current,
      [key]: value,
    }));
  }

  function handleSelectFestival(slug: string) {
    setSelectedSlug(slug);
  }

  function handleRefitMap() {
    setSelectedSlug(null);
    setMapRefitNonce((current) => current + 1);
  }

  function resetFilters() {
    setFilters({
      region: undefined,
      category: undefined,
      keyword: undefined,
      startDate: undefined,
      endDate: undefined,
      status: "all",
      sort: "startDateDesc",
      syncWithMap: false,
    });
    setMapBounds(undefined);
    setSelectedSlug(null);
    setMapRefitNonce((current) => current + 1);
  }

  function handleNearbyPlaceholder() {
    window.alert("내 주변 축제 기능은 위치 권한과 거리 계산을 붙여 다음 단계에서 연결할 예정입니다.");
  }

  const contextLabel = filters.syncWithMap ? "현재 지도 영역 결과" : "검색 결과";

  return (
    <div className="min-h-screen overflow-x-hidden bg-[linear-gradient(180deg,#f6f2ea_0%,#eef3f5_100%)] lg:h-screen lg:overflow-hidden">
      <div className="mx-auto flex min-h-screen max-w-[1600px] flex-col lg:h-screen lg:max-w-none">
        <div className="px-4 pb-3 pt-4 lg:px-6 lg:pb-4 lg:pt-6">
          <div className="mx-auto max-w-[1600px]">
            <FilterBar
              filters={filters}
              total={festivalQuery.data.total}
              ongoingCount={ongoingCount}
              upcomingCount={upcomingCount}
              isPending={isPending}
              isListOpen={isListOpen}
              onToggleList={() => setIsListOpen((current) => !current)}
              onRefitMap={handleRefitMap}
              onFilterChange={updateFilter}
              onReset={resetFilters}
              onNearbyPlaceholder={handleNearbyPlaceholder}
            />
          </div>
        </div>

        <div className="flex-1 px-4 pb-6 lg:min-h-0 lg:px-6 lg:pb-6">
          <div className="mx-auto flex max-w-[1600px] flex-col gap-4 lg:h-full lg:min-h-0">
            <div className="relative h-[52vh] min-h-[420px] max-h-[620px] overflow-hidden rounded-[34px] border border-white/70 bg-slate-100 shadow-[0_34px_90px_rgba(15,23,42,0.16)] lg:h-full lg:min-h-0 lg:max-h-none">
              <FestivalMap
                festivals={festivals}
                selectedSlug={activeSelectedSlug}
                onSelectFestival={handleSelectFestival}
                onBoundsChange={setMapBounds}
                fitKey={fitKey}
                className="h-full rounded-none"
              />

              <div className="pointer-events-none absolute inset-x-0 top-0 z-[500] h-32 bg-gradient-to-b from-slate-950/14 to-transparent" />
              <div className="pointer-events-none absolute inset-y-0 left-0 z-[500] hidden w-[420px] bg-gradient-to-r from-slate-950/10 to-transparent lg:block" />

              <aside
                className={cn(
                  "pointer-events-auto absolute bottom-4 left-4 top-4 z-[650] hidden w-[390px] transition-all duration-300 lg:block",
                  isListOpen ? "translate-x-0 opacity-100" : "-translate-x-[calc(100%+1rem)] opacity-0",
                )}
              >
                <div className="h-full overflow-hidden rounded-[28px] border border-white/70 bg-white/92 shadow-[0_24px_60px_rgba(15,23,42,0.14)] backdrop-blur-xl">
                  <FestivalList
                    festivals={festivals}
                    selectedSlug={activeSelectedSlug}
                    isFetching={festivalQuery.isFetching}
                    errorMessage={festivalQuery.error instanceof Error ? festivalQuery.error.message : null}
                    contextLabel={contextLabel}
                    onRetry={() => festivalQuery.refetch()}
                    onSelectFestival={handleSelectFestival}
                  />
                </div>
              </aside>

              {!isListOpen ? (
                <div className="pointer-events-auto absolute left-4 top-4 z-[660] hidden lg:block">
                  <Button variant="secondary" onClick={() => setIsListOpen(true)}>
                    <PanelsTopLeft className="mr-2 h-4 w-4" />
                    목록 열기
                  </Button>
                </div>
              ) : null}

              <div className="pointer-events-auto absolute right-4 top-4 z-[660] hidden flex-col gap-2 lg:flex">
                <Button variant="secondary" size="sm" onClick={handleRefitMap}>
                  <MapPinned className="mr-2 h-4 w-4" />
                  전국 보기
                </Button>
                {activeSelectedSlug ? (
                  <Button variant="outline" size="sm" onClick={() => setSelectedSlug(null)}>
                    <X className="mr-2 h-4 w-4" />
                    선택 해제
                  </Button>
                ) : null}
              </div>
            </div>

            <div className="rounded-[28px] border border-white/70 bg-white/92 p-4 shadow-[0_24px_60px_rgba(15,23,42,0.12)] backdrop-blur-xl lg:hidden">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-medium text-[color:var(--color-ink-soft)]">{contextLabel}</p>
                  <p className="mt-1 text-2xl font-semibold text-[color:var(--color-ink)]">{festivals.length}개</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button variant="secondary" size="sm" onClick={handleRefitMap}>
                    <MapPinned className="mr-2 h-4 w-4" />
                    전국 보기
                  </Button>
                  {activeSelectedSlug ? (
                    <Button variant="outline" size="sm" onClick={() => setSelectedSlug(null)}>
                      <X className="mr-2 h-4 w-4" />
                      선택 해제
                    </Button>
                  ) : null}
                </div>
              </div>

              <div className="mt-4 overflow-hidden rounded-[24px] border border-[color:var(--color-line)]">
                <FestivalList
                  festivals={festivals}
                  selectedSlug={activeSelectedSlug}
                  isFetching={festivalQuery.isFetching}
                  errorMessage={festivalQuery.error instanceof Error ? festivalQuery.error.message : null}
                  contextLabel={contextLabel}
                  fillHeight={false}
                  onRetry={() => festivalQuery.refetch()}
                  onSelectFestival={handleSelectFestival}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

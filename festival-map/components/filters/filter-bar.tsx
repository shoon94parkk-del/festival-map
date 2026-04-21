"use client";

import { useState } from "react";
import {
  CalendarRange,
  List,
  MapPinned,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Target,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  FESTIVAL_STATUS_FILTER_OPTIONS,
  FEATURED_CATEGORY_OPTIONS,
  REGION_OPTIONS,
  SORT_OPTIONS,
} from "@/lib/festival/constants";
import type { FestivalListFilters } from "@/lib/festival/types";
import { cn } from "@/lib/utils";

type FilterBarProps = {
  filters: FestivalListFilters;
  total: number;
  ongoingCount: number;
  upcomingCount: number;
  isPending?: boolean;
  isListOpen: boolean;
  onToggleList: () => void;
  onRefitMap: () => void;
  onFilterChange: <Key extends keyof FestivalListFilters>(key: Key, value: FestivalListFilters[Key]) => void;
  onReset: () => void;
  onNearbyPlaceholder: () => void;
};

const fieldClassName =
  "h-11 rounded-2xl border border-[color:var(--color-line)] bg-white/92 px-4 text-sm text-[color:var(--color-ink)] outline-none transition focus:border-[color:var(--color-brand)] focus:ring-2 focus:ring-[color:var(--color-brand-muted)]";

const chipClassName =
  "inline-flex h-10 items-center justify-center rounded-full px-4 text-sm font-medium transition-colors";

function FilterChip({
  active,
  label,
  onClick,
}: {
  active: boolean;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        chipClassName,
        active
          ? "bg-[color:var(--color-ink)] text-white shadow-sm"
          : "border border-[color:var(--color-line)] bg-white/88 text-[color:var(--color-ink-soft)] hover:bg-white hover:text-[color:var(--color-ink)]",
      )}
    >
      {label}
    </button>
  );
}

function StatPill({
  label,
  value,
  tone = "default",
}: {
  label: string;
  value: string;
  tone?: "default" | "success" | "warning";
}) {
  return (
    <div
      className={cn(
        "rounded-full px-4 py-2 text-sm font-medium",
        tone === "success" && "bg-emerald-100 text-emerald-800",
        tone === "warning" && "bg-amber-100 text-amber-800",
        tone === "default" && "bg-[color:var(--color-brand-muted)] text-[color:var(--color-brand-strong)]",
      )}
    >
      <span className="mr-2 opacity-75">{label}</span>
      <span className="font-semibold">{value}</span>
    </div>
  );
}

export function FilterBar({
  filters,
  total,
  ongoingCount,
  upcomingCount,
  isPending,
  isListOpen,
  onToggleList,
  onRefitMap,
  onFilterChange,
  onReset,
  onNearbyPlaceholder,
}: FilterBarProps) {
  const [showMobileAdvanced, setShowMobileAdvanced] = useState(false);
  const activeQuickFilters = [filters.region, filters.category, filters.keyword, filters.startDate, filters.endDate].filter(
    Boolean,
  ).length + (filters.status !== "all" ? 1 : 0);

  return (
    <div className="rounded-[30px] border border-white/70 bg-white/88 p-4 shadow-[0_22px_60px_rgba(15,23,42,0.12)] backdrop-blur-xl lg:p-5">
      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
          <div className="max-w-2xl">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[color:var(--color-brand-strong)]">
              Festival Map Korea
            </p>
            <h1 className="mt-2 text-2xl font-semibold tracking-tight text-[color:var(--color-ink)] lg:text-[2rem]">
              오늘 갈 축제를 지도에서 빠르게 찾기
            </h1>
            <p className="mt-2 text-sm leading-6 text-[color:var(--color-ink-soft)]">
              진행 상태, 테마, 지역을 빠르게 바꾸면서 지도와 목록을 함께 탐색해보세요.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <StatPill label="전체" value={`${total}개`} />
            <StatPill label="진행중" value={`${ongoingCount}개`} tone="success" />
            <StatPill label="예정" value={`${upcomingCount}개`} tone="warning" />
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-[minmax(0,1.4fr)_auto_auto_auto_auto]">
          <label className="relative sm:col-span-2 xl:col-span-1">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[color:var(--color-ink-soft)]" />
            <Input
              value={filters.keyword ?? ""}
              placeholder="축제명, 지역, 태그로 검색"
              className="pl-11"
              onChange={(event) => onFilterChange("keyword", event.target.value || undefined)}
            />
          </label>

          <Button
            variant={isListOpen ? "default" : "outline"}
            className="w-full justify-center xl:w-auto"
            onClick={onToggleList}
          >
            <List className="mr-2 h-4 w-4" />
            {isListOpen ? "목록 닫기" : "목록 열기"}
          </Button>

          <Button
            variant={filters.syncWithMap ? "default" : "outline"}
            className="w-full justify-center xl:w-auto"
            onClick={() => onFilterChange("syncWithMap", !filters.syncWithMap)}
          >
            <MapPinned className="mr-2 h-4 w-4" />
            지도 영역만
          </Button>

          <Button variant="secondary" className="w-full justify-center xl:w-auto" onClick={onRefitMap}>
            <Target className="mr-2 h-4 w-4" />
            전국 보기
          </Button>

          <Button variant="secondary" className="w-full justify-center xl:w-auto" onClick={onNearbyPlaceholder}>
            내 주변 축제
          </Button>
        </div>

        <div className="md:hidden">
          <Button variant="ghost" size="sm" onClick={() => setShowMobileAdvanced((current) => !current)}>
            <SlidersHorizontal className="mr-2 h-4 w-4" />
            {showMobileAdvanced ? "세부 필터 접기" : "세부 필터 보기"}
          </Button>
        </div>

        <div className="grid gap-4 xl:grid-cols-[0.7fr_1.3fr]">
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-2 text-sm font-medium text-[color:var(--color-ink-soft)]">
              <SlidersHorizontal className="h-4 w-4" />
              상태 빠른 필터
            </div>
            <div className="flex flex-wrap gap-2">
              {FESTIVAL_STATUS_FILTER_OPTIONS.map((option) => (
                <FilterChip
                  key={option.value}
                  label={option.label}
                  active={filters.status === option.value}
                  onClick={() => onFilterChange("status", option.value)}
                />
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-2 text-sm font-medium text-[color:var(--color-ink-soft)]">
              <CalendarRange className="h-4 w-4" />
              테마 빠른 필터
            </div>
            <div className="flex flex-wrap gap-2">
              <FilterChip
                label="전체 테마"
                active={!filters.category}
                onClick={() => onFilterChange("category", undefined)}
              />
              {FEATURED_CATEGORY_OPTIONS.map((option) => (
                <FilterChip
                  key={option.value}
                  label={option.label}
                  active={filters.category === option.value}
                  onClick={() => onFilterChange("category", option.value)}
                />
              ))}
            </div>
          </div>
        </div>

        <div className={cn("hidden gap-3 md:grid md:grid-cols-2 xl:grid-cols-[1fr_1fr_1fr_1fr_auto]", showMobileAdvanced && "grid")}>
          <select
            value={filters.region ?? ""}
            className={fieldClassName}
            onChange={(event) => onFilterChange("region", event.target.value || undefined)}
          >
            <option value="">모든 지역</option>
            {REGION_OPTIONS.map((region) => (
              <option key={region} value={region}>
                {region}
              </option>
            ))}
          </select>

          <input
            type="date"
            value={filters.startDate ?? ""}
            className={fieldClassName}
            onChange={(event) => onFilterChange("startDate", event.target.value || undefined)}
          />

          <input
            type="date"
            value={filters.endDate ?? ""}
            className={fieldClassName}
            onChange={(event) => onFilterChange("endDate", event.target.value || undefined)}
          />

          <select
            value={filters.sort}
            className={fieldClassName}
            onChange={(event) => onFilterChange("sort", event.target.value as FestivalListFilters["sort"])}
          >
            {SORT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>

          <Button variant="ghost" onClick={onReset}>
            <RotateCcw className="mr-2 h-4 w-4" />
            필터 초기화
          </Button>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-sm text-[color:var(--color-ink-soft)]">
          <span>{activeQuickFilters > 0 ? `현재 ${activeQuickFilters}개의 조건이 적용되어 있습니다.` : "전체 축제를 보고 있습니다."}</span>
          {isPending ? <span className="rounded-full bg-slate-100 px-3 py-1 text-xs">주소와 동기화 중</span> : null}
        </div>
      </div>
    </div>
  );
}

"use client";

import { useEffect } from "react";

import { FestivalCard } from "@/components/festival/festival-card";
import { Button } from "@/components/ui/button";
import type { Festival } from "@/lib/festival/types";
import { cn } from "@/lib/utils";

type FestivalListProps = {
  festivals: Festival[];
  selectedSlug?: string | null;
  isFetching?: boolean;
  errorMessage?: string | null;
  contextLabel?: string;
  fillHeight?: boolean;
  onRetry?: () => void;
  onSelectFestival?: (slug: string) => void;
};

export function FestivalList({
  festivals,
  selectedSlug,
  isFetching,
  errorMessage,
  contextLabel = "검색 결과",
  fillHeight = true,
  onRetry,
  onSelectFestival,
}: FestivalListProps) {
  useEffect(() => {
    if (!selectedSlug) {
      return;
    }

    document.getElementById(`festival-card-${selectedSlug}`)?.scrollIntoView({
      block: "nearest",
      behavior: "smooth",
    });
  }, [selectedSlug]);

  if (errorMessage) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-4 px-6 py-8 text-center">
        <div className="space-y-2">
          <p className="text-lg font-semibold text-[color:var(--color-ink)]">목록을 불러오지 못했습니다</p>
          <p className="text-sm leading-6 text-[color:var(--color-ink-soft)]">{errorMessage}</p>
        </div>
        <Button onClick={onRetry}>다시 시도</Button>
      </div>
    );
  }

  if (festivals.length === 0) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-3 px-6 py-8 text-center">
        <p className="text-lg font-semibold text-[color:var(--color-ink)]">조건에 맞는 축제가 없습니다</p>
        <p className="max-w-sm text-sm leading-6 text-[color:var(--color-ink-soft)]">
          상태, 날짜, 지역 조건을 조금 넓히거나 지도 영역 동기화를 꺼서 다시 확인해보세요.
        </p>
      </div>
    );
  }

  return (
    <div className={cn("flex min-h-0 flex-col", fillHeight && "h-full")}>
      <div className="border-b border-[color:var(--color-line)] bg-white/92 px-5 py-4 backdrop-blur">
        <div className="flex items-end justify-between gap-3">
          <div>
            <p className="text-sm font-medium text-[color:var(--color-ink-soft)]">{contextLabel}</p>
            <p className="mt-1 text-2xl font-semibold text-[color:var(--color-ink)]">{festivals.length}개</p>
          </div>
          {isFetching ? (
            <div className="rounded-full bg-[color:var(--color-brand-muted)] px-3 py-1 text-xs font-medium text-[color:var(--color-brand-strong)]">
              목록 갱신 중
            </div>
          ) : null}
        </div>
      </div>

      <div className={cn("space-y-3 px-4 py-4", fillHeight && "flex-1 overflow-y-auto")}>
        {festivals.map((festival) => (
          <FestivalCard
            key={festival.slug}
            festival={festival}
            isSelected={festival.slug === selectedSlug}
            onSelectFestival={onSelectFestival}
          />
        ))}
      </div>
    </div>
  );
}

import Image from "next/image";
import Link from "next/link";
import { KeyboardEvent } from "react";

import { FestivalStatusBadge } from "@/components/festival/festival-status-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { formatFestivalDateRange, getFestivalDdayLabel, getFestivalLocationLabel } from "@/lib/festival/formatters";
import type { Festival } from "@/lib/festival/types";
import { cn } from "@/lib/utils";

type FestivalCardProps = {
  festival: Festival;
  isSelected?: boolean;
  onSelectFestival?: (slug: string) => void;
};

export function FestivalCard({ festival, isSelected, onSelectFestival }: FestivalCardProps) {
  const ddayLabel = getFestivalDdayLabel(festival);

  function handleSelect() {
    onSelectFestival?.(festival.slug);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      handleSelect();
    }
  }

  return (
    <Card
      id={`festival-card-${festival.slug}`}
      role="button"
      tabIndex={0}
      onClick={handleSelect}
      onKeyDown={handleKeyDown}
      className={cn(
        "group cursor-pointer overflow-hidden rounded-[24px] border border-transparent p-3 transition-all hover:-translate-y-0.5 hover:shadow-[0_18px_40px_rgba(15,23,42,0.12)]",
        isSelected && "border-[color:var(--color-brand)] ring-2 ring-[color:var(--color-brand-muted)]",
      )}
    >
      <div className="flex gap-3">
        <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-[18px] bg-[color:var(--color-panel)]">
          <Image
            src={festival.thumbnailUrl ?? "/images/festivals/cherry.svg"}
            alt={festival.title}
            fill
            className="object-cover"
            sizes="96px"
          />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <FestivalStatusBadge status={festival.status} />
            <Badge variant="neutral">{ddayLabel}</Badge>
          </div>

          <h3 className="mt-2 line-clamp-2 text-base font-semibold leading-6 text-[color:var(--color-ink)]">
            {festival.title}
          </h3>
          <p className="mt-1 text-xs font-medium text-[color:var(--color-ink-soft)]">{getFestivalLocationLabel(festival)}</p>
          <p className="mt-2 line-clamp-2 text-sm leading-6 text-[color:var(--color-ink-soft)]">
            {festival.summary ?? festival.description}
          </p>
        </div>
      </div>

      <div className="mt-3 flex items-center justify-between gap-3 border-t border-[color:var(--color-line)] pt-3">
        <div className="min-w-0">
          <p className="text-xs font-medium text-[color:var(--color-ink-soft)]">{festival.category ?? "축제"}</p>
          <p className="truncate text-sm font-semibold text-[color:var(--color-ink)]">
            {formatFestivalDateRange(festival.startDate, festival.endDate)}
          </p>
        </div>

        <Link href={`/festivals/${festival.slug}`} onClick={(event) => event.stopPropagation()}>
          <Button variant="secondary" size="sm">
            상세보기
          </Button>
        </Link>
      </div>
    </Card>
  );
}

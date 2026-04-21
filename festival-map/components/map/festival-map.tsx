"use client";

import dynamic from "next/dynamic";

import type { FestivalMapProps } from "@/components/map/types";

const LeafletFestivalMap = dynamic(
  () => import("@/components/map/leaflet-festival-map").then((module) => module.LeafletFestivalMap),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full min-h-[360px] items-center justify-center rounded-[32px] bg-[color:var(--color-panel)] text-sm text-[color:var(--color-ink-soft)]">
        지도를 불러오는 중입니다.
      </div>
    ),
  },
);

export function FestivalMap(props: FestivalMapProps) {
  return <LeafletFestivalMap {...props} />;
}

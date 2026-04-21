import type { Metadata } from "next";

import { FestivalHomeClient } from "@/components/festival/festival-home-client";
import { parseFestivalListFilters } from "@/lib/validation/festival";
import { listFestivals } from "@/server/services/festival-service";

export const metadata: Metadata = {
  title: "지도에서 찾는 한국 축제",
  description: "한국의 축제를 지도, 리스트, 상태 필터로 탐색하는 Festival Map Korea 홈 화면",
  openGraph: {
    title: "Festival Map Korea",
    description: "현재 진행 중인 축제와 예정된 축제를 지도 위에서 바로 탐색해보세요.",
  },
};

export const dynamic = "force-dynamic";

type HomePageProps = {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
};

export default async function Home({ searchParams }: HomePageProps) {
  const resolvedSearchParams = searchParams ? await searchParams : {};
  const filters = parseFestivalListFilters(resolvedSearchParams);
  const initialData = await listFestivals(filters);

  return <FestivalHomeClient initialFilters={filters} initialData={initialData} />;
}

import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { FestivalDetailView } from "@/components/festival/festival-detail-view";
import { getFestivalDetail } from "@/server/services/festival-service";

type FestivalDetailPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: FestivalDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const festival = await getFestivalDetail(slug);

  if (!festival) {
    return {
      title: "축제를 찾을 수 없습니다",
    };
  }

  return {
    title: festival.title,
    description: festival.summary ?? festival.description ?? `${festival.region}에서 열리는 축제 상세 정보`,
    openGraph: {
      title: festival.title,
      description: festival.summary ?? festival.description ?? `${festival.region}에서 열리는 축제 상세 정보`,
      images: festival.thumbnailUrl ? [{ url: festival.thumbnailUrl }] : undefined,
    },
  };
}

export default async function FestivalDetailPage({ params }: FestivalDetailPageProps) {
  const { slug } = await params;
  const festival = await getFestivalDetail(slug);

  if (!festival) {
    notFound();
  }

  return <FestivalDetailView festival={festival} />;
}

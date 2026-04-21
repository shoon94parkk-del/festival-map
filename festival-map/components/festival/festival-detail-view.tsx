import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ExternalLink, MapPin, Phone } from "lucide-react";

import { FestivalStatusBadge } from "@/components/festival/festival-status-badge";
import { FestivalMap } from "@/components/map/festival-map";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { formatFestivalDateRange, getFestivalLocationLabel } from "@/lib/festival/formatters";
import type { Festival } from "@/lib/festival/types";
import { createExternalLink, formatNullableText } from "@/lib/utils";

export function FestivalDetailView({ festival }: { festival: Festival }) {
  const homepageUrl = createExternalLink(festival.homepageUrl);

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-[1240px] flex-col gap-6 px-4 py-8 xl:px-0">
      <div className="flex items-center justify-between gap-3">
        <Link href="/">
          <Button variant="ghost">
            <ArrowLeft className="mr-2 h-4 w-4" />
            지도 홈으로
          </Button>
        </Link>
        <FestivalStatusBadge status={festival.status} />
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.05fr_0.95fr]">
        <Card className="overflow-hidden">
          <div className="relative h-[320px] sm:h-[420px]">
            <Image
              src={festival.thumbnailUrl ?? "/images/festivals/cherry.svg"}
              alt={festival.title}
              fill
              className="object-cover"
              sizes="(max-width: 1024px) 100vw, 640px"
            />
            <div className="absolute inset-x-0 top-0 flex flex-wrap gap-2 p-6">
              {festival.category ? <Badge>{festival.category}</Badge> : null}
              {festival.isFree ? <Badge variant="neutral">무료</Badge> : <Badge variant="neutral">유료 가능</Badge>}
            </div>
          </div>
        </Card>

        <Card>
          <CardHeader className="gap-4">
            <div className="space-y-2">
              <p className="text-sm font-medium text-[color:var(--color-brand-strong)]">{getFestivalLocationLabel(festival)}</p>
              <h1 className="text-3xl font-semibold tracking-tight text-[color:var(--color-ink)]">{festival.title}</h1>
              <p className="text-base leading-7 text-[color:var(--color-ink-soft)]">{festival.summary ?? festival.description}</p>
            </div>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-[22px] bg-[color:var(--color-panel)] p-4">
                <p className="text-sm font-medium text-[color:var(--color-ink-soft)]">행사 기간</p>
                <p className="mt-2 text-base font-semibold text-[color:var(--color-ink)]">
                  {formatFestivalDateRange(festival.startDate, festival.endDate)}
                </p>
              </div>
              <div className="rounded-[22px] bg-[color:var(--color-panel)] p-4">
                <p className="text-sm font-medium text-[color:var(--color-ink-soft)]">행사 장소</p>
                <p className="mt-2 text-base font-semibold text-[color:var(--color-ink)]">{formatNullableText(festival.venueName)}</p>
              </div>
            </div>

            <div className="space-y-4 text-sm leading-7 text-[color:var(--color-ink-soft)]">
              <div className="flex gap-3">
                <MapPin className="mt-1 h-4 w-4 shrink-0 text-[color:var(--color-brand-strong)]" />
                <div>
                  <p className="font-medium text-[color:var(--color-ink)]">주소</p>
                  <p>{formatNullableText(festival.address)}</p>
                </div>
              </div>
              <div className="flex gap-3">
                <Phone className="mt-1 h-4 w-4 shrink-0 text-[color:var(--color-brand-strong)]" />
                <div>
                  <p className="font-medium text-[color:var(--color-ink)]">문의</p>
                  <p>{formatNullableText(festival.phone, "문의처 정보 없음")}</p>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {festival.tags.map((tag) => (
                <Badge key={tag} variant="neutral">
                  #{tag}
                </Badge>
              ))}
            </div>

            <div className="flex flex-wrap gap-3">
              {homepageUrl ? (
                <a href={homepageUrl} target="_blank" rel="noreferrer">
                  <Button>
                    홈페이지 방문
                    <ExternalLink className="ml-2 h-4 w-4" />
                  </Button>
                </a>
              ) : null}
              <div className="rounded-full border border-[color:var(--color-line)] bg-white px-4 py-2 text-sm text-[color:var(--color-ink-soft)]">
                좌표 {festival.latitude.toFixed(4)}, {festival.longitude.toFixed(4)}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.05fr_0.95fr]">
        <Card>
          <CardHeader>
            <h2 className="text-xl font-semibold text-[color:var(--color-ink)]">상세 설명</h2>
          </CardHeader>
          <CardContent className="space-y-4 text-base leading-8 text-[color:var(--color-ink-soft)]">
            <p>{festival.description ?? festival.summary ?? "상세 설명이 준비되지 않았습니다."}</p>
            <p>
              이 페이지는 로컬 MVP를 위해 구성된 상세 보기이며, 향후 TourAPI 연동 시 운영시간, 주최기관, 상세 이미지
              갤러리 같은 필드를 확장하기 쉽도록 구조를 분리해 두었습니다.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <h2 className="text-xl font-semibold text-[color:var(--color-ink)]">지도 미리보기</h2>
          </CardHeader>
          <CardContent>
            <FestivalMap
              festivals={[festival]}
              selectedSlug={festival.slug}
              fitKey={festival.slug}
              interactive={false}
              className="h-[320px]"
            />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

import type { FestivalSortOption, FestivalStatus } from "@/lib/festival/types";

export const REGION_OPTIONS = [
  "서울",
  "경기",
  "인천",
  "강원",
  "충북",
  "충남",
  "대전",
  "세종",
  "전북",
  "전남",
  "광주",
  "경북",
  "경남",
  "대구",
  "부산",
  "울산",
  "제주",
] as const;

export const STATUS_LABELS: Record<FestivalStatus, string> = {
  ongoing: "진행중",
  upcoming: "예정",
  ended: "종료",
};

export const SORT_OPTIONS: Array<{ value: FestivalSortOption; label: string }> = [
  { value: "startDateDesc", label: "최신 시작일순" },
  { value: "endDateAsc", label: "마감 임박순" },
  { value: "titleAsc", label: "가나다순" },
];

export const FESTIVAL_STATUS_FILTER_OPTIONS = [
  { value: "all", label: "전체" },
  { value: "ongoing", label: "진행중" },
  { value: "upcoming", label: "예정" },
  { value: "ended", label: "종료" },
] as const;

export const FEATURED_CATEGORY_OPTIONS = [
  { value: "벚꽃축제", label: "벚꽃" },
  { value: "불꽃축제", label: "불꽃" },
  { value: "맥주축제", label: "맥주" },
  { value: "재즈페스티벌", label: "재즈" },
  { value: "전통문화축제", label: "전통" },
  { value: "야시장", label: "야시장" },
  { value: "정원축제", label: "정원" },
  { value: "자연축제", label: "자연" },
] as const;

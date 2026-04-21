import type { Festival } from "@/lib/festival/types";
import type { MapBounds } from "@/lib/map/types";

export type FestivalMapProps = {
  festivals: Festival[];
  selectedSlug?: string | null;
  onSelectFestival?: (slug: string) => void;
  onBoundsChange?: (bounds: MapBounds) => void;
  fitKey?: string;
  interactive?: boolean;
  className?: string;
};

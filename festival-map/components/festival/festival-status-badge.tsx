import { Badge } from "@/components/ui/badge";
import { getFestivalStatusLabel } from "@/lib/festival/formatters";
import type { FestivalStatus } from "@/lib/festival/types";

export function FestivalStatusBadge({ status }: { status: FestivalStatus }) {
  if (status === "ongoing") {
    return <Badge variant="success">{getFestivalStatusLabel(status)}</Badge>;
  }

  if (status === "upcoming") {
    return <Badge variant="warning">{getFestivalStatusLabel(status)}</Badge>;
  }

  return <Badge variant="neutral">{getFestivalStatusLabel(status)}</Badge>;
}

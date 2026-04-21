"use client";

import Link from "next/link";
import L from "leaflet";
import { useEffect } from "react";
import { MapContainer, Marker, Popup, TileLayer, useMap, useMapEvents } from "react-leaflet";

import { FestivalStatusBadge } from "@/components/festival/festival-status-badge";
import type { FestivalMapProps } from "@/components/map/types";
import { formatFestivalDateRange } from "@/lib/festival/formatters";
import {
  DEFAULT_KOREA_CENTER,
  DEFAULT_KOREA_ZOOM,
  KOREA_FIT_BOUNDS,
  KOREA_MAX_BOUNDS,
} from "@/lib/map/types";
import { cn } from "@/lib/utils";

function createMarkerIcon(status: "ongoing" | "upcoming" | "ended", isSelected: boolean) {
  const color = status === "ongoing" ? "#1f9d6a" : status === "upcoming" ? "#d97706" : "#64748b";
  const ring = isSelected ? "#0f172a" : "rgba(255,255,255,0.92)";
  const size = isSelected ? 24 : 18;

  return L.divIcon({
    className: "festival-marker-wrapper",
    html: `
      <div
        style="
          width:${size}px;
          height:${size}px;
          border-radius:999px;
          background:${color};
          border:4px solid ${ring};
          box-shadow:0 12px 26px rgba(15,23,42,0.24);
        "
      ></div>
    `,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    popupAnchor: [0, -size / 2],
  });
}

function BoundsReporter({
  enabled,
  onBoundsChange,
}: {
  enabled: boolean;
  onBoundsChange?: FestivalMapProps["onBoundsChange"];
}) {
  const map = useMapEvents({
    moveend() {
      if (!enabled || !onBoundsChange) {
        return;
      }

      const bounds = map.getBounds();
      onBoundsChange({
        northEastLat: bounds.getNorthEast().lat,
        northEastLng: bounds.getNorthEast().lng,
        southWestLat: bounds.getSouthWest().lat,
        southWestLng: bounds.getSouthWest().lng,
      });
    },
  });

  useEffect(() => {
    if (!enabled || !onBoundsChange) {
      return;
    }

    const bounds = map.getBounds();
    onBoundsChange({
      northEastLat: bounds.getNorthEast().lat,
      northEastLng: bounds.getNorthEast().lng,
      southWestLat: bounds.getSouthWest().lat,
      southWestLng: bounds.getSouthWest().lng,
    });
  }, [enabled, map, onBoundsChange]);

  return null;
}

function getFitPadding(map: L.Map) {
  const size = map.getSize();

  if (size.x < 768) {
    return {
      paddingTopLeft: [24, 24] as L.PointTuple,
      paddingBottomRight: [24, 24] as L.PointTuple,
    };
  }

  return {
    paddingTopLeft: [420, 80] as L.PointTuple,
    paddingBottomRight: [64, 64] as L.PointTuple,
  };
}

function FitToFestivals({
  festivals,
  fitKey,
}: {
  festivals: FestivalMapProps["festivals"];
  fitKey?: string;
}) {
  const map = useMap();

  useEffect(() => {
    if (festivals.length === 0) {
      map.fitBounds(KOREA_FIT_BOUNDS, { padding: [40, 40] });
      return;
    }

    if (festivals.length === 1) {
      map.setView([festivals[0].latitude, festivals[0].longitude], 11);
      return;
    }

    const bounds = L.latLngBounds(festivals.map((festival) => [festival.latitude, festival.longitude] as [number, number]));
    map.fitBounds(bounds, {
      ...getFitPadding(map),
      maxZoom: 11,
    });
  }, [festivals, fitKey, map]);

  return null;
}

function FocusSelectedFestival({
  festivals,
  selectedSlug,
}: {
  festivals: FestivalMapProps["festivals"];
  selectedSlug?: string | null;
}) {
  const map = useMap();

  useEffect(() => {
    if (!selectedSlug) {
      return;
    }

    const selectedFestival = festivals.find((festival) => festival.slug === selectedSlug);
    if (!selectedFestival) {
      return;
    }

    map.flyTo([selectedFestival.latitude, selectedFestival.longitude], Math.max(map.getZoom(), 10), {
      duration: 0.55,
    });

    const size = map.getSize();
    if (size.x < 768) {
      map.panBy([0, -120], { animate: true, duration: 0.3 });
      return;
    }

    map.panBy([180, 0], { animate: true, duration: 0.3 });
  }, [festivals, map, selectedSlug]);

  return null;
}

export function LeafletFestivalMap({
  festivals,
  selectedSlug,
  onSelectFestival,
  onBoundsChange,
  fitKey,
  interactive = true,
  className,
}: FestivalMapProps) {
  return (
    <div
      className={cn(
        "h-full overflow-hidden rounded-[32px] bg-[#dbe7ee] shadow-[0_24px_60px_rgba(20,34,57,0.16)]",
        className,
      )}
    >
      <MapContainer
        className="h-full w-full"
        center={DEFAULT_KOREA_CENTER}
        zoom={DEFAULT_KOREA_ZOOM}
        minZoom={6}
        maxZoom={13}
        maxBounds={KOREA_MAX_BOUNDS}
        maxBoundsViscosity={1}
        scrollWheelZoom={interactive}
        dragging={interactive}
        doubleClickZoom={interactive}
        zoomControl={interactive}
        touchZoom={interactive}
        keyboard={interactive}
        attributionControl={interactive}
        worldCopyJump={false}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/">CARTO</a>'
          url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
        />
        <FitToFestivals festivals={festivals} fitKey={fitKey} />
        <FocusSelectedFestival festivals={festivals} selectedSlug={selectedSlug} />
        <BoundsReporter enabled={interactive} onBoundsChange={onBoundsChange} />

        {festivals.map((festival) => (
          <Marker
            key={festival.slug}
            position={[festival.latitude, festival.longitude]}
            icon={createMarkerIcon(festival.status, festival.slug === selectedSlug)}
            eventHandlers={{
              click: () => onSelectFestival?.(festival.slug),
            }}
          >
            <Popup minWidth={260}>
              <div className="space-y-3">
                <FestivalStatusBadge status={festival.status} />
                <div className="space-y-1">
                  <p className="text-base font-semibold text-slate-900">{festival.title}</p>
                  <p className="text-sm text-slate-600">
                    {festival.region}
                    {festival.subRegion ? ` · ${festival.subRegion}` : ""}
                  </p>
                </div>
                <p className="text-sm leading-6 text-slate-600">{festival.summary}</p>
                <p className="text-sm font-medium text-slate-900">
                  {formatFestivalDateRange(festival.startDate, festival.endDate)}
                </p>
                <Link
                  href={`/festivals/${festival.slug}`}
                  className="inline-flex rounded-full bg-slate-900 px-3 py-2 text-sm font-medium text-white"
                >
                  상세 페이지로 이동
                </Link>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}

export type MapProviderKey = "leaflet";

export type MapBounds = {
  northEastLat: number;
  northEastLng: number;
  southWestLat: number;
  southWestLng: number;
};

export const DEFAULT_KOREA_CENTER: [number, number] = [36.35, 127.85];
export const DEFAULT_KOREA_ZOOM = 7;
export const KOREA_FIT_BOUNDS: [[number, number], [number, number]] = [
  [33.0, 124.5],
  [38.9, 131.0],
];
export const KOREA_MAX_BOUNDS: [[number, number], [number, number]] = [
  [32.0, 123.5],
  [39.6, 132.5],
];

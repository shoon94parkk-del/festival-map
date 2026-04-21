import type { FestivalInput } from "@/lib/festival/types";
import { env } from "@/lib/validation/env";

import { MockFestivalProvider } from "@/server/providers/mock-festival-provider";
import { PlaceholderTourApiProvider } from "@/server/providers/tour-api-provider";

export type FestivalProviderFetchParams = {
  region?: string;
  updatedAfter?: string;
};

export interface FestivalProvider {
  readonly source: "mock" | "tourapi";
  fetchFestivals(params?: FestivalProviderFetchParams): Promise<FestivalInput[]>;
}

export function resolveFestivalProvider(providerKey = env.FESTIVAL_PROVIDER): FestivalProvider {
  if (providerKey === "tourapi") {
    return new PlaceholderTourApiProvider();
  }

  return new MockFestivalProvider();
}

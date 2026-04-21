import { env } from "@/lib/validation/env";
import type { FestivalInput } from "@/lib/festival/types";

import type { FestivalProvider } from "@/server/providers/festival-provider";

export class PlaceholderTourApiProvider implements FestivalProvider {
  readonly source = "tourapi" as const;

  constructor(private readonly apiKey = env.TOUR_API_KEY) {}

  async fetchFestivals(): Promise<FestivalInput[]> {
    if (!this.apiKey) {
      throw new Error(
        "TourAPI provider is not enabled. Add TOUR_API_KEY to .env and replace the placeholder mapper in server/providers/tour-api-provider.ts.",
      );
    }

    throw new Error(
      "TourAPI integration is scaffolded but not implemented yet. Use FESTIVAL_PROVIDER=mock for the local MVP or finish the fetch + mapping logic here.",
    );
  }
}

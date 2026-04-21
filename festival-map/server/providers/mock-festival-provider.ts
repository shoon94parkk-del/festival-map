import { buildMockFestivals } from "@/data/mock-festivals";
import { validateFestivalInput } from "@/lib/validation/festival";
import type { FestivalInput } from "@/lib/festival/types";

import type { FestivalProvider } from "@/server/providers/festival-provider";

export class MockFestivalProvider implements FestivalProvider {
  readonly source = "mock" as const;

  async fetchFestivals(): Promise<FestivalInput[]> {
    return buildMockFestivals().map((festival) => validateFestivalInput(festival));
  }
}

import { z } from "zod";

const envSchema = z.object({
  DATABASE_URL: z.string().min(1).default("file:./dev.db"),
  FESTIVAL_PROVIDER: z.enum(["mock", "tourapi"]).default("mock"),
  NEXT_PUBLIC_MAP_PROVIDER: z.enum(["leaflet"]).default("leaflet"),
  TOUR_API_KEY: z.string().optional(),
});

export const env = envSchema.parse({
  DATABASE_URL: process.env.DATABASE_URL,
  FESTIVAL_PROVIDER: process.env.FESTIVAL_PROVIDER,
  NEXT_PUBLIC_MAP_PROVIDER: process.env.NEXT_PUBLIC_MAP_PROVIDER,
  TOUR_API_KEY: process.env.TOUR_API_KEY,
});

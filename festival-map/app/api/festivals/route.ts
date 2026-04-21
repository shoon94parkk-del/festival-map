import { ZodError } from "zod";

import { listFestivals } from "@/server/services/festival-service";
import { parseFestivalListFilters } from "@/lib/validation/festival";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const searchParams = Object.fromEntries(new URL(request.url).searchParams.entries());
    const filters = parseFestivalListFilters(searchParams);
    const payload = await listFestivals(filters);

    return Response.json(payload);
  } catch (error) {
    if (error instanceof ZodError) {
      return Response.json(
        {
          message: "잘못된 필터 값입니다.",
          issues: error.flatten(),
        },
        { status: 400 },
      );
    }

    console.error(error);

    return Response.json(
      {
        message: "축제 목록을 불러오지 못했습니다.",
      },
      { status: 500 },
    );
  }
}

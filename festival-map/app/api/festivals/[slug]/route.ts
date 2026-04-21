import { getFestivalDetail } from "@/server/services/festival-service";

export const dynamic = "force-dynamic";

export async function GET(_request: Request, context: { params: Promise<{ slug: string }> }) {
  const { slug } = await context.params;
  const festival = await getFestivalDetail(slug);

  if (!festival) {
    return Response.json(
      {
        message: "축제를 찾을 수 없습니다.",
      },
      { status: 404 },
    );
  }

  return Response.json({ festival });
}

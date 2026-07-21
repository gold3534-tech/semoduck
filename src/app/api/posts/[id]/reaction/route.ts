import { NextResponse } from "next/server";
import { z } from "zod";
import { togglePostReaction } from "@/features/post/react/index.server";

const schema = z.object({
  type: z.enum(["like", "bookmark"])
});

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  if (!id) {
    return NextResponse.json({ error: "게시글 ID가 없습니다." }, { status: 400 });
  }

  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "잘못된 요청입니다." }, { status: 400 });
  }

  const result = await togglePostReaction({
    postId: id,
    reactionType: parsed.data.type
  });

  return result.ok
    ? NextResponse.json(result.data, { status: result.status })
    : NextResponse.json({ error: result.error }, { status: result.status });
}

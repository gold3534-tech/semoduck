import { NextResponse } from "next/server";
import { toggleGalleryFollow } from "@/features/gallery/follow/index.server";

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  const result = await toggleGalleryFollow(slug);

  return result.ok
    ? NextResponse.json(result.data, { status: result.status })
    : NextResponse.json({ error: result.error }, { status: result.status });
}

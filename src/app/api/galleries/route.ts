import { NextResponse } from "next/server";
import { getGalleries } from "@/server/db/galleries";

export async function GET() {
  try {
    return NextResponse.json({ galleries: await getGalleries() });
  } catch {
    return NextResponse.json({ error: "갤러리 목록을 불러오지 못했습니다." }, { status: 500 });
  }
}

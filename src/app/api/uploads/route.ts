import { NextResponse } from "next/server";
import sharp from "sharp";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export const runtime = "nodejs";

const bucket = "market-images";
const maxUploadBytes = 10 * 1024 * 1024;
const allowedImageTypes = new Set(["image/jpeg", "image/png", "image/webp"]);

export async function POST(request: Request) {
  const supabase = await createServerSupabaseClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) {
    return NextResponse.json({ error: "로그인이 필요합니다." }, { status: 401 });
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ error: "업로드 요청을 읽지 못했습니다." }, { status: 400 });
  }

  const file = formData.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "업로드할 파일을 선택해 주세요." }, { status: 400 });
  }
  if (!allowedImageTypes.has(file.type)) {
    return NextResponse.json({ error: "JPG, PNG, WebP 이미지만 업로드할 수 있습니다." }, { status: 400 });
  }
  if (file.size <= 0 || file.size > maxUploadBytes) {
    return NextResponse.json({ error: "이미지는 10MB 이하만 업로드할 수 있습니다." }, { status: 400 });
  }

  let optimizedImage: Buffer;
  let imageWidth: number;
  let imageHeight: number;
  try {
    const result = await sharp(Buffer.from(await file.arrayBuffer()), {
      failOn: "warning",
      limitInputPixels: 40_000_000,
    })
      .rotate()
      .resize({ width: 2000, height: 2000, fit: "inside", withoutEnlargement: true })
      .webp({ quality: 82, effort: 4 })
      .toBuffer({ resolveWithObject: true });
    optimizedImage = result.data;
    imageWidth = result.info.width;
    imageHeight = result.info.height;
  } catch {
    return NextResponse.json({ error: "손상되었거나 지원하지 않는 이미지입니다." }, { status: 400 });
  }

  const path = `${auth.user.id}/${Date.now()}-${crypto.randomUUID()}.webp`;
  const upload = await supabase.storage.from(bucket).upload(path, optimizedImage, {
    contentType: "image/webp",
    cacheControl: "31536000",
    upsert: false,
  });
  if (upload.error) {
    return NextResponse.json({ error: "이미지를 저장하지 못했습니다." }, { status: 500 });
  }

  const publicUrl = supabase.storage.from(bucket).getPublicUrl(path).data.publicUrl;
  const asset = await supabase
    .from("media_assets")
    .insert({
      owner_id: auth.user.id,
      bucket,
      object_path: path,
      public_url: publicUrl,
      original_name: file.name.slice(0, 255),
      mime_type: "image/webp",
      byte_size: optimizedImage.byteLength,
      width: imageWidth,
      height: imageHeight,
    })
    .select("id")
    .single();

  if (asset.error) {
    await supabase.storage.from(bucket).remove([path]);
    return NextResponse.json({ error: "이미지 기록을 저장하지 못했습니다." }, { status: 500 });
  }

  return NextResponse.json({ id: asset.data.id, url: publicUrl, path });
}

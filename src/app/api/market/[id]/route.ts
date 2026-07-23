import { NextResponse } from "next/server";
import { z } from "zod";
import { isAdminEmail } from "@/lib/auth";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { invalidateMarketData } from "@/server/cache/invalidation";

const updateSchema = z.object({
  tradeType: z.enum(["sell", "exchange", "giveaway"]).optional(),
  title: z.string().min(2).optional(),
  description: z.string().min(2).optional(),
  price: z.coerce.number().int().min(0).optional(),
  region: z.string().optional(),
  imageUrl: z.string().optional(),
  status: z.enum(["active", "reserved", "completed", "hidden"]).optional()
});

async function requireSession(id: string) {
  const authClient = await createServerSupabaseClient();
  const { data, error: authError } = await authClient.auth.getUser();
  if (authError && authError.name !== "AuthSessionMissingError") {
    return { error: NextResponse.json({ error: "로그인 상태를 확인하지 못했습니다." }, { status: 500 }) };
  }
  const user = data.user;
  if (!user) return { error: NextResponse.json({ error: "로그인이 필요합니다." }, { status: 401 }) };

  const admin = createAdminSupabaseClient();
  const { data: item, error: itemError } = await admin.from("market_items").select("seller_id").eq("id", id).maybeSingle();
  if (itemError) return { error: NextResponse.json({ error: "거래글을 확인하지 못했습니다." }, { status: 500 }) };
  if (!item) return { error: NextResponse.json({ error: "거래글을 찾을 수 없습니다." }, { status: 404 }) };
  return { admin, user, isOwner: item?.seller_id === user.id, isAdmin: isAdminEmail(user.email) };
}

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await requireSession(id);
  if (session.error) return session.error;
  if (!session.isOwner) return NextResponse.json({ error: "수정 권한이 없습니다." }, { status: 403 });

  let inputPayload: unknown;
  try {
    inputPayload = await request.json();
  } catch {
    return NextResponse.json({ error: "요청 본문을 읽지 못했습니다." }, { status: 400 });
  }
  const parsed = updateSchema.safeParse(inputPayload);
  if (!parsed.success) return NextResponse.json({ error: "입력값을 확인해 주세요." }, { status: 400 });
  const body = parsed.data;
  const updatePayload = {
    ...(body.tradeType ? { trade_type: body.tradeType } : {}),
    ...(body.title ? { title: body.title } : {}),
    ...(body.description ? { description: body.description } : {}),
    ...(typeof body.price === "number" ? { price: body.price } : {}),
    ...(typeof body.region === "string" ? { region: body.region } : {}),
    ...(typeof body.imageUrl === "string" ? { image_url: body.imageUrl || null } : {}),
    ...(body.status ? { status: body.status } : {}),
    updated_at: new Date().toISOString()
  };

  const { data: updated, error } = await session.admin
    .from("market_items")
    .update(updatePayload)
    .eq("id", id)
    .eq("seller_id", session.user.id)
    .select("id")
    .maybeSingle();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  if (!updated) return NextResponse.json({ error: "수정 권한이 없습니다." }, { status: 403 });
  invalidateMarketData(id);
  return NextResponse.json({ ok: true });
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await requireSession(id);
  if (session.error) return session.error;
  if (!session.isOwner && !session.isAdmin) return NextResponse.json({ error: "삭제 권한이 없습니다." }, { status: 403 });

  let query = session.admin.from("market_items").update({ status: "hidden", updated_at: new Date().toISOString() }).eq("id", id);
  if (!session.isAdmin) query = query.eq("seller_id", session.user.id);
  const { data: updated, error } = await query.select("id").maybeSingle();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  if (!updated) return NextResponse.json({ error: "삭제 권한이 없습니다." }, { status: 403 });
  invalidateMarketData(id);
  return NextResponse.json({ ok: true });
}

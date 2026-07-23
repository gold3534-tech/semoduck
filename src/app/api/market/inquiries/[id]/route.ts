import { NextResponse } from "next/server";
import { z } from "zod";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { createServerSupabaseClient } from "@/lib/supabase/server";

const updateSchema = z.object({
  content: z.string().min(2)
});

async function requireOwner(id: string) {
  const authClient = await createServerSupabaseClient();
  const { data, error: authError } = await authClient.auth.getUser();
  if (authError && authError.name !== "AuthSessionMissingError") {
    return { error: NextResponse.json({ error: "로그인 상태를 확인하지 못했습니다." }, { status: 500 }) };
  }
  const user = data.user;
  if (!user) return { error: NextResponse.json({ error: "로그인이 필요합니다." }, { status: 401 }) };

  const admin = createAdminSupabaseClient();
  const { data: inquiry, error: inquiryError } = await admin.from("market_inquiries").select("user_id").eq("id", id).maybeSingle();
  if (inquiryError) return { error: NextResponse.json({ error: "문의를 확인하지 못했습니다." }, { status: 500 }) };
  if (!inquiry) return { error: NextResponse.json({ error: "문의를 찾을 수 없습니다." }, { status: 404 }) };
  if (inquiry?.user_id !== user.id) return { error: NextResponse.json({ error: "권한이 없습니다." }, { status: 403 }) };

  return { admin, userId: user.id };
}

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const owner = await requireOwner(id);
  if (owner.error) return owner.error;

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "요청 본문을 읽지 못했습니다." }, { status: 400 });
  }
  const parsed = updateSchema.safeParse(payload);
  if (!parsed.success) return NextResponse.json({ error: "문의 내용을 2자 이상 입력해 주세요." }, { status: 400 });
  const { data: updated, error } = await owner.admin
    .from("market_inquiries")
    .update({ content: parsed.data.content, updated_at: new Date().toISOString() })
    .eq("id", id)
    .eq("user_id", owner.userId)
    .select("id")
    .maybeSingle();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  if (!updated) return NextResponse.json({ error: "수정 권한이 없습니다." }, { status: 403 });
  return NextResponse.json({ ok: true });
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const owner = await requireOwner(id);
  if (owner.error) return owner.error;

  const { data: updated, error } = await owner.admin
    .from("market_inquiries")
    .update({ is_deleted: true, updated_at: new Date().toISOString() })
    .eq("id", id)
    .eq("user_id", owner.userId)
    .select("id")
    .maybeSingle();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  if (!updated) return NextResponse.json({ error: "삭제 권한이 없습니다." }, { status: 403 });
  return NextResponse.json({ ok: true });
}

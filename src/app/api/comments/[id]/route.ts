import { NextResponse } from "next/server";
import { z } from "zod";
import { isAdminEmail } from "@/lib/auth";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { invalidatePostData } from "@/server/cache/invalidation";

const updateSchema = z.object({
  content: z.string().min(1)
});

async function requireCommentAccess(id: string) {
  const authClient = await createServerSupabaseClient();
  const { data, error: authError } = await authClient.auth.getUser();
  if (authError && authError.name !== "AuthSessionMissingError") {
    return { error: NextResponse.json({ error: "로그인 상태를 확인하지 못했습니다." }, { status: 500 }) };
  }
  const user = data.user;
  if (!user) return { error: NextResponse.json({ error: "로그인이 필요합니다." }, { status: 401 }) };

  const admin = createAdminSupabaseClient();
  const { data: comment, error: commentError } = await admin.from("comments").select("user_id,post_id").eq("id", id).maybeSingle();
  if (commentError) return { error: NextResponse.json({ error: "댓글을 확인하지 못했습니다." }, { status: 500 }) };
  if (!comment) return { error: NextResponse.json({ error: "댓글을 찾을 수 없습니다." }, { status: 404 }) };
  return { admin, user, comment, isOwner: comment?.user_id === user.id, isAdmin: isAdminEmail(user.email) };
}

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const access = await requireCommentAccess(id);
  if (access.error) return access.error;
  if (!access.isOwner) return NextResponse.json({ error: "수정 권한이 없습니다." }, { status: 403 });

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "요청 본문을 읽지 못했습니다." }, { status: 400 });
  }
  const parsed = updateSchema.safeParse(payload);
  if (!parsed.success) return NextResponse.json({ error: "댓글 내용을 입력해 주세요." }, { status: 400 });
  const { data: updated, error } = await access.admin
    .from("comments")
    .update({ content: parsed.data.content, updated_at: new Date().toISOString() })
    .eq("id", id)
    .eq("user_id", access.user.id)
    .select("id")
    .maybeSingle();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  if (!updated) return NextResponse.json({ error: "수정 권한이 없습니다." }, { status: 403 });
  invalidatePostData(access.comment.post_id ?? undefined);
  return NextResponse.json({ ok: true });
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const access = await requireCommentAccess(id);
  if (access.error) return access.error;
  if (!access.isOwner && !access.isAdmin) return NextResponse.json({ error: "삭제 권한이 없습니다." }, { status: 403 });

  let query = access.admin.from("comments").update({ is_deleted: true, updated_at: new Date().toISOString() }).eq("id", id);
  if (!access.isAdmin) query = query.eq("user_id", access.user.id);
  const { data: updated, error } = await query.select("id").maybeSingle();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  if (!updated) return NextResponse.json({ error: "삭제 권한이 없습니다." }, { status: 403 });

  invalidatePostData(access.comment.post_id ?? undefined);
  return NextResponse.json({ ok: true });
}

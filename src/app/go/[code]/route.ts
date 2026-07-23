import { NextResponse } from "next/server";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";

export async function GET(request: Request, { params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  if (!/^[A-Za-z0-9_-]{8,32}$/.test(code)) {
    return NextResponse.redirect(new URL("/goods", request.url), 302);
  }

  const admin = createAdminSupabaseClient();
  const { data } = await admin.from("external_links").select("id,original_url").eq("short_code", code).maybeSingle();
  if (!data) return NextResponse.redirect(new URL("/goods", request.url), 302);

  void admin
    .from("external_links")
    .update({ last_visited_at: new Date().toISOString() })
    .eq("id", data.id);

  return NextResponse.redirect(data.original_url, 307);
}

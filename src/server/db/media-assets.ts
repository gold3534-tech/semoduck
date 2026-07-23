import { createAdminSupabaseClient } from "@/lib/supabase/admin";

export async function getOwnedMediaAsset(assetId: string | null | undefined, ownerId: string) {
  if (!assetId) return null;
  const admin = createAdminSupabaseClient();
  const result = await admin
    .from("media_assets")
    .select("id,public_url")
    .eq("id", assetId)
    .eq("owner_id", ownerId)
    .is("deleted_at", null)
    .is("linked_type", null)
    .maybeSingle();
  if (result.error) throw result.error;
  if (!result.data) throw new Error("사용할 수 없는 이미지입니다.");
  return result.data;
}

export async function linkMediaAsset(assetId: string | null | undefined, linkedType: "post" | "market_item", linkedId: string) {
  if (!assetId) return;
  const admin = createAdminSupabaseClient();
  const result = await admin
    .from("media_assets")
    .update({ linked_type: linkedType, linked_id: linkedId })
    .eq("id", assetId)
    .is("linked_type", null)
    .select("id")
    .maybeSingle();
  if (result.error || !result.data) throw result.error ?? new Error("이미지가 이미 사용 중입니다.");
}

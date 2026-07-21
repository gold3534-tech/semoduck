import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";
import type { GalleryFollow, GalleryFollowTarget } from "../model/types";

export const galleryRepository = {
  async findFollowTargetBySlug(
    supabase: SupabaseClient,
    slug: string
  ): Promise<GalleryFollowTarget | null> {
    const { data, error } = await supabase
      .from("galleries")
      .select("id, follower_count")
      .eq("slug", slug)
      .maybeSingle();

    if (error) throw error;
    if (!data) return null;

    return {
      id: String(data.id),
      followerCount: Number(data.follower_count ?? 0)
    };
  },

  async findFollow(
    supabase: SupabaseClient,
    { galleryId, userId }: { galleryId: string; userId: string }
  ): Promise<GalleryFollow | null> {
    const { data, error } = await supabase
      .from("gallery_follows")
      .select("id")
      .eq("gallery_id", galleryId)
      .eq("user_id", userId)
      .maybeSingle();

    if (error) throw error;
    return data ? { id: String(data.id) } : null;
  },

  async createFollow(
    supabase: SupabaseClient,
    { galleryId, userId }: { galleryId: string; userId: string }
  ): Promise<void> {
    const { error } = await supabase.from("gallery_follows").insert({
      gallery_id: galleryId,
      user_id: userId
    });

    if (error) throw error;
  },

  async deleteFollow(
    supabase: SupabaseClient,
    { followId, userId }: { followId: string; userId: string }
  ): Promise<void> {
    const { error } = await supabase
      .from("gallery_follows")
      .delete()
      .eq("id", followId)
      .eq("user_id", userId);

    if (error) throw error;
  },

  async recalculateFollowerCount(
    supabase: SupabaseClient,
    galleryId: string
  ): Promise<number> {
    const { error: rpcError } = await supabase.rpc(
      "recalculate_gallery_follower_count",
      { target_gallery_id: galleryId }
    );

    if (rpcError) throw rpcError;

    const { data, error } = await supabase
      .from("galleries")
      .select("follower_count")
      .eq("id", galleryId)
      .single();

    if (error) throw error;
    return Number(data.follower_count ?? 0);
  }
};

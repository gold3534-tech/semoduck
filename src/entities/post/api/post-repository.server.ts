import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";

type TogglePostReactionRow = {
  is_active: boolean;
  new_count: number;
};

export const postRepository = {
  async toggleReaction(
    supabase: SupabaseClient,
    {
      postId,
      reactionType
    }: { postId: string; reactionType: "like" | "bookmark" }
  ) {
    const { data, error } = await supabase
      .rpc("toggle_post_reaction", {
        target_post_id: postId,
        reaction_type: reactionType
      })
      .single();

    if (error) throw error;

    const result = data as TogglePostReactionRow | null;
    return {
      active: Boolean(result?.is_active),
      count: Number(result?.new_count ?? 0)
    };
  }
};

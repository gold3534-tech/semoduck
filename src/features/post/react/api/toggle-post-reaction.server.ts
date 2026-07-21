import "server-only";

import { postRepository } from "@/entities/post/index.server";
import { createServerSupabaseClient } from "@/shared/api/supabase/server";
import type {
  PostReactionType,
  TogglePostReactionServiceResult
} from "../model/types";

export async function togglePostReaction({
  postId,
  reactionType
}: {
  postId: string;
  reactionType: PostReactionType;
}): Promise<TogglePostReactionServiceResult> {
  try {
    const supabase = await createServerSupabaseClient();
    if (!supabase) {
      return { ok: false, status: 500, error: "Supabase 클라이언트를 생성하지 못했습니다." };
    }

    const {
      data: { user },
      error: userError
    } = await supabase.auth.getUser();
    if (userError || !user) {
      return { ok: false, status: 401, error: "로그인이 필요합니다." };
    }

    const data = await postRepository.toggleReaction(supabase, {
      postId,
      reactionType
    });
    return { ok: true, status: 200, data };
  } catch (error) {
    return {
      ok: false,
      status: 500,
      error: error instanceof Error ? error.message : "처리하지 못했습니다."
    };
  }
}

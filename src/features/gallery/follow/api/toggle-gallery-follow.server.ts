import "server-only";

import { galleryRepository } from "@/entities/gallery/index.server";
import { createServerSupabaseClient } from "@/shared/api/supabase/server";
import type { ToggleGalleryFollowResult } from "../model/types";

export async function toggleGalleryFollow(
  slug: string
): Promise<ToggleGalleryFollowResult> {
  if (!slug.trim()) {
    return { ok: false, status: 400, error: "갤러리 주소가 없습니다." };
  }

  try {
    const supabase = await createServerSupabaseClient();
    if (!supabase) {
      return {
        ok: false,
        status: 500,
        error: "Supabase 클라이언트를 생성하지 못했습니다."
      };
    }

    const {
      data: { user },
      error: userError
    } = await supabase.auth.getUser();

    if (userError || !user) {
      return { ok: false, status: 401, error: "로그인이 필요합니다." };
    }

    const gallery = await galleryRepository.findFollowTargetBySlug(
      supabase,
      slug
    );
    if (!gallery) {
      return { ok: false, status: 404, error: "갤러리를 찾을 수 없습니다." };
    }

    const existingFollow = await galleryRepository.findFollow(supabase, {
      galleryId: gallery.id,
      userId: user.id
    });
    const followed = !existingFollow;

    if (existingFollow) {
      await galleryRepository.deleteFollow(supabase, {
        followId: existingFollow.id,
        userId: user.id
      });
    } else {
      await galleryRepository.createFollow(supabase, {
        galleryId: gallery.id,
        userId: user.id
      });
    }

    const followerCount = await galleryRepository.recalculateFollowerCount(
      supabase,
      gallery.id
    );

    return { ok: true, status: 200, data: { followed, followerCount } };
  } catch (error) {
    return {
      ok: false,
      status: 500,
      error:
        error instanceof Error
          ? error.message
          : "갤러리 팔로우 처리에 실패했습니다."
    };
  }
}

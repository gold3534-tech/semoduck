import "server-only";

import { unstable_cache } from "next/cache";
import { createDataSupabaseClient } from "@/lib/supabase/data";
import { appAsset } from "@/lib/app-assets";
import type { Gallery } from "@/types/domain";

async function getGalleriesUncached(): Promise<Gallery[]> {
  const supabase = createDataSupabaseClient();
  const { data, error } = await supabase
    .from("galleries")
    .select("id,name,slug,description,category,thumbnail_url,follower_count,post_count")
    .order("follower_count", { ascending: false });

  if (error) throw new Error("갤러리 목록을 불러오지 못했습니다.", { cause: error });

  return data.map((gallery) => ({
    id: gallery.id,
    name: gallery.name,
    slug: gallery.slug,
    description: gallery.description,
    category: gallery.category,
    thumbnail: gallery.thumbnail_url ?? appAsset("/semoduck-icon.png"),
    followerCount: gallery.follower_count ?? 0,
    postCount: gallery.post_count ?? 0,
    tags: [gallery.category].filter(Boolean)
  }));
}

export const getGalleries = unstable_cache(getGalleriesUncached, ["galleries-list"], {
  revalidate: 3600,
  tags: ["galleries"],
});

async function getGalleryBySlugUncached(slug: string) {
  const supabase = createDataSupabaseClient();
  const { data, error } = await supabase
    .from("galleries")
    .select("id,name,slug,description,category,follower_count,post_count")
    .eq("slug", slug)
    .maybeSingle();

  if (error) throw new Error("갤러리 정보를 불러오지 못했습니다.", { cause: error });
  return data;
}

export async function getGalleryBySlug(slug: string) {
  return unstable_cache(() => getGalleryBySlugUncached(slug), ["gallery-by-slug", slug], {
    revalidate: 3600,
    tags: ["galleries", `gallery:${slug}`],
  })();
}

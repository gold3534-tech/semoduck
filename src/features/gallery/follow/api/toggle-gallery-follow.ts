import type { GalleryFollowResult } from "../model/types";

type GalleryFollowResponse = GalleryFollowResult | { error: string };

export async function requestGalleryFollowToggle(
  slug: string
): Promise<{ response: Response; data: GalleryFollowResponse }> {
  const response = await fetch(
    `/api/galleries/${encodeURIComponent(slug)}/follow`,
    { method: "POST" }
  );
  const data = (await response.json()) as GalleryFollowResponse;

  return { response, data };
}

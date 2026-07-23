import "server-only";

import { revalidatePath, revalidateTag } from "next/cache";

export function invalidatePostData(postId?: string, gallerySlug?: string) {
  revalidateTag("home-base");
  revalidatePath("/");
  if (postId) revalidatePath(`/posts/${postId}`);
  if (gallerySlug) revalidatePath(`/galleries/${gallerySlug}`);
}

export function invalidateMarketData(itemId?: string) {
  revalidateTag("home-base");
  revalidatePath("/");
  revalidatePath("/market");
  if (itemId) revalidatePath(`/market/${itemId}`);
}

export function invalidateGalleryData(slug?: string) {
  revalidateTag("home-base");
  revalidateTag("galleries");
  revalidatePath("/");
  revalidatePath("/galleries");
  if (slug) {
    revalidateTag(`gallery:${slug}`);
    revalidatePath(`/galleries/${slug}`);
  }
}

export function invalidateGoodsData(productId?: string) {
  revalidateTag("home-base");
  revalidatePath("/");
  revalidatePath("/goods");
  if (productId) revalidatePath(`/goods/${productId}`);
}

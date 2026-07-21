export type LikedProductMeta = {
  id: string;
  title?: string;
  image?: string;
  href?: string;
  price?: number;
  mallName?: string;
};

export const likedProductsChangedEvent = "semoduck:liked-products-changed";

const likedKey = (productId: string) => `semoduck:liked-product:${productId}`;
const metaKey = (productId: string) => `semoduck:liked-product-meta:${productId}`;

export function isProductLiked(productId: string) {
  return window.localStorage.getItem(likedKey(productId)) === "1";
}

export function setProductLiked(product: LikedProductMeta, liked: boolean) {
  window.localStorage.setItem(likedKey(product.id), liked ? "1" : "0");
  if (liked) {
    window.localStorage.setItem(metaKey(product.id), JSON.stringify(product));
  } else {
    window.localStorage.removeItem(metaKey(product.id));
  }
  window.dispatchEvent(new Event(likedProductsChangedEvent));
}

export function readLikedProducts(): LikedProductMeta[] {
  const products: LikedProductMeta[] = [];

  for (let index = 0; index < window.localStorage.length; index += 1) {
    const key = window.localStorage.key(index);
    if (!key?.startsWith("semoduck:liked-product:")) continue;
    if (window.localStorage.getItem(key) !== "1") continue;

    const id = key.replace("semoduck:liked-product:", "");
    const fallback: LikedProductMeta = {
      id,
      title: id,
      href: id.startsWith("external:") ? "/goods" : `/goods/${id}`
    };

    try {
      const raw = window.localStorage.getItem(metaKey(id));
      const parsed: unknown = raw ? JSON.parse(raw) : null;
      if (!parsed || typeof parsed !== "object") {
        products.push(fallback);
        continue;
      }

      const meta = parsed as Record<string, unknown>;
      products.push({
        id,
        title: typeof meta.title === "string" ? meta.title : fallback.title,
        image: typeof meta.image === "string" ? meta.image : undefined,
        href: typeof meta.href === "string" ? meta.href : fallback.href,
        price: typeof meta.price === "number" ? meta.price : undefined,
        mallName: typeof meta.mallName === "string" ? meta.mallName : undefined
      });
    } catch {
      products.push(fallback);
    }
  }

  return products;
}

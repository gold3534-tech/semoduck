import { ProductCardView, productPrice, type Product } from "@/entities/product";
import { ProductLikeButton } from "@/features/product/like";
import { externalGoodsDetailHref } from "@/lib/goods-detail-link";

export function ProductCard({ product }: { product: Product }) {
  const price = productPrice(product);
  const externalOffer = product.id.startsWith("naver-") ? product.offers[0] : null;
  const href = externalOffer
    ? externalGoodsDetailHref({
        title: product.title,
        image: product.image,
        mallName: externalOffer.mallName,
        price: externalOffer.price,
        url: externalOffer.url,
        category: product.category
      })
    : `/goods/${product.id}`;

  return (
    <ProductCardView
      product={product}
      href={href}
      likeAction={
        <ProductLikeButton
          productId={product.id}
          initialCount={product.bookmarkCount}
          compact
          product={{
            title: product.title,
            image: product.image,
            href,
            price,
            mallName: product.offers[0]?.mallName || product.brand || product.category
          }}
        />
      }
    />
  );
}

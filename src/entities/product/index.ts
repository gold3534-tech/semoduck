export type { OfferSource, Product, ProductOffer } from "./model/types";
export { productFromDbRow, productSelect } from "./model/mapper";
export {
  fallbackRecommendedProducts,
  fallbackTags,
  keywordsForPost,
  productPrice
} from "./model/recommendation";
export { ProductCard as ProductCardView } from "./ui/product-card";

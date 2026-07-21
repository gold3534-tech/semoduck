export type OfferSource =
  | "official_shop"
  | "naver_shopping"
  | "coupang"
  | "user_submission"
  | "internal_market"
  | "external_search";

export type ProductOffer = {
  id: string;
  source: OfferSource;
  mallName: string;
  price: number;
  shippingFee: number;
  condition: "new" | "used" | "opened_unused" | "damaged" | "unknown";
  isOfficial: boolean;
  isUsed: boolean;
  specialBenefit?: string;
  url: string;
};

export type Product = {
  id: string;
  title: string;
  normalizedTitle: string;
  brand: string;
  category: string;
  description: string;
  image: string;
  isOfficialProduct: boolean;
  tags: string[];
  gallerySlugs: string[];
  bookmarkCount: number;
  offers: ProductOffer[];
};

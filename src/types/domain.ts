export type PostType =
  | "general"
  | "question"
  | "review"
  | "purchase_help"
  | "info"
  | "trade"
  | "transfer"
  | "giveaway"
  | "notice";

export type Gallery = {
  id: string;
  name: string;
  slug: string;
  description: string;
  category: string;
  thumbnail: string;
  followerCount: number;
  postCount: number;
  tags: string[];
};

export type Post = {
  id: string;
  gallerySlug: string;
  title: string;
  author: string;
  type: PostType;
  content: string;
  tags: string[];
  likeCount: number;
  commentCount: number;
  bookmarkCount: number;
  createdAt: string;
  image: string;
};

export type MarketItem = {
  id: string;
  title: string;
  tradeType: "sell" | "exchange" | "transfer" | "giveaway";
  status: "active" | "reserved" | "completed" | "hidden" | "reported";
  price: number;
  region: string;
  author: string;
  gallerySlug: string;
  image: string;
  description: string;
};

export type EventItem = {
  id: string;
  gallerySlug: string;
  title: string;
  eventType: "release" | "reservation" | "popup_store" | "concert" | "collaboration" | "restock" | "etc";
  endDate: string;
  url: string;
};

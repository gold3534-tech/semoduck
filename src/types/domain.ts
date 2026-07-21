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

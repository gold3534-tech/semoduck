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

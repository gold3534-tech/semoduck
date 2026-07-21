export type PostReactionType = "like" | "bookmark";

export type TogglePostReactionServiceResult =
  | { ok: true; status: 200; data: { active: boolean; count: number } }
  | { ok: false; status: 401 | 500; error: string };

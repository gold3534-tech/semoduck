export type GalleryFollowResult = {
  followed: boolean;
  followerCount: number;
};

export type ToggleGalleryFollowResult =
  | { ok: true; status: 200; data: GalleryFollowResult }
  | { ok: false; status: 400 | 401 | 404 | 500; error: string };

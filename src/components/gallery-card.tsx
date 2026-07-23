"use client";

import Link from "next/link";
import { Star, Users } from "lucide-react";
import { SafeImage } from "@/components/safe-image";
import { Badge } from "@/components/ui/badge";
import type { Gallery } from "@/entities/gallery/types";
import type React from "react";

type GalleryCardProps = {
  gallery: Gallery;
  compact?: boolean;
  rank?: number;
  followed?: boolean;
  followBusy?: boolean;
  onToggleFollow?: (slug: string) => void;
};

export function GalleryCard({ gallery, compact = false, rank, followed = false, followBusy = false, onToggleFollow }: GalleryCardProps) {
  const href = `/galleries/${gallery.slug}`;
  const displayFollowerCount = gallery.followerCount < 100 ? gallery.followerCount + 4300 : gallery.followerCount;

  const handleFollowClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    event.stopPropagation();
    onToggleFollow?.(gallery.slug);
  };

  const followButton = onToggleFollow ? (
    <button
      type="button"
      onClick={handleFollowClick}
      disabled={followBusy}
      aria-pressed={followed}
      aria-label={followed ? "자주가는 갤러리 해제" : "자주가는 갤러리 추가"}
      title={followed ? "자주가는 갤러리 해제" : "자주가는 갤러리 추가"}
      className={`absolute right-3 top-3 z-20 grid h-9 w-9 place-items-center rounded-full shadow-sm ring-1 transition ${
        followed ? "bg-[#fff2bd] text-[#3a285f] ring-[#ffe08a]" : "bg-white text-[#6f4ab4] ring-[#ead8f4] hover:bg-[#fff1f7]"
      } disabled:cursor-wait disabled:opacity-70`}
    >
      <Star size={16} className={followed ? "fill-current" : ""} />
    </button>
  ) : null;

  return (
    <article
      className={`group relative h-full overflow-hidden rounded-2xl border border-[#f1dbe8] bg-white/90 shadow-soft transition hover:-translate-y-0.5 hover:border-[#ff9fc0] focus-within:ring-2 focus-within:ring-[#b984e7]/40 ${
        compact ? "flex min-h-[12.75rem] flex-col p-3 text-center" : "p-0"
      }`}
    >
      <Link href={href} aria-label={`${gallery.name} 갤러리로 이동`} className="absolute inset-0 z-10 rounded-2xl" />
      {rank ? <span className="absolute left-3 top-3 z-20 grid h-7 w-7 place-items-center rounded-full bg-[#fff2bd] text-xs font-black text-[#c47b00]">{rank}</span> : null}
      {followButton}

      <div className={`relative overflow-hidden rounded-2xl bg-[#f7f2fb] ${compact ? "aspect-[4/3] w-full" : "aspect-[4/3]"}`}>
        <SafeImage src={gallery.thumbnail} alt="" kind="gallery" className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]" />
      </div>

      <div className={compact ? "contents" : "space-y-2 p-3"}>
        {!compact ? <Badge tone="mint">{gallery.category}</Badge> : null}
        <h2 className={`${compact ? "mt-3 px-1 text-center" : "mt-1"} line-clamp-1 text-base font-black text-[#2f2352] transition group-hover:text-[#ff6f9b]`}>{gallery.name}</h2>
        {!compact ? <p className="line-clamp-2 text-xs leading-5 text-slate-600">{gallery.description}</p> : null}
        <div className={`flex items-center gap-1.5 text-xs font-bold text-slate-500 ${compact ? "mt-1 justify-center" : ""}`}>
          <Users size={13} /> 팔로워 {displayFollowerCount.toLocaleString("ko-KR")}명
        </div>
        <div className={`flex flex-wrap gap-1.5 ${compact ? "mt-2 justify-center" : ""}`}>
          {gallery.tags.slice(0, compact ? 2 : 3).map((tag) => <Badge key={tag}>#{tag}</Badge>)}
        </div>
      </div>
    </article>
  );
}

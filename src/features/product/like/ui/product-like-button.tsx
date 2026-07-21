"use client";

import { Heart } from "lucide-react";
import { useEffect, useState } from "react";
import type React from "react";
import { isProductLiked, setProductLiked, type LikedProductMeta } from "../model/liked-product-storage";

export function ProductLikeButton({
  productId,
  initialCount = 0,
  compact = false,
  product
}: {
  productId: string;
  initialCount?: number;
  compact?: boolean;
  product?: Omit<LikedProductMeta, "id">;
}) {
  const [liked, setLiked] = useState(false);
  const [count, setCount] = useState(initialCount);

  useEffect(() => {
    setLiked(isProductLiked(productId));
  }, [productId]);

  function toggle(event: React.MouseEvent<HTMLButtonElement>) {
    event.preventDefault();
    event.stopPropagation();
    setLiked((current) => {
      const next = !current;
      setProductLiked({ id: productId, ...product }, next);
      setCount((value) => Math.max(0, value + (next ? 1 : -1)));
      return next;
    });
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={liked}
      className={`inline-flex items-center justify-center gap-1 rounded-full bg-white/95 font-black text-[#ff6f9b] shadow-sm ring-1 ring-[#f4dbe7] transition hover:bg-[#fff1f7] ${
        compact ? "h-8 w-8 text-xs" : "min-h-9 px-3 text-xs"
      }`}
    >
      <Heart size={compact ? 15 : 16} className={liked ? "fill-current" : ""} />
      {compact ? null : count}
    </button>
  );
}

"use client";

import { useEffect, useMemo, useState } from "react";
import { firstImageUrl } from "@/lib/image-urls";
import { appAsset } from "@/lib/app-assets";

type SafeImageKind = "product" | "gallery" | "profile" | "banner";

const fallbackByKind: Record<SafeImageKind, string> = {
  product: appAsset("/semoduck-icon.png"),
  gallery: appAsset("/semoduck-icon.png"),
  profile: appAsset("/semoduck-profile-duck.webp"),
  banner: appAsset("/semoduck-icon.png")
};

type SafeImageProps = {
  src?: string | null;
  alt?: string;
  kind?: SafeImageKind;
  fallbackSrc?: string;
  className?: string;
  loading?: "lazy" | "eager";
};

function usableSrc(src?: string | null) {
  const value = firstImageUrl(src);
  return value && value !== "/placeholder-goods.svg" ? value : "";
}

export function SafeImage({ src, alt = "", kind = "product", fallbackSrc, className = "h-full w-full object-cover", loading = "lazy" }: SafeImageProps) {
  const fallback = fallbackSrc || fallbackByKind[kind];
  const initialSrc = useMemo(() => usableSrc(src) || fallback, [fallback, src]);
  const [currentSrc, setCurrentSrc] = useState(initialSrc);

  useEffect(() => {
    setCurrentSrc(initialSrc);
  }, [initialSrc]);

  return (
    // Remote and user-provided URLs can fail independently of Next.js image optimization.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={currentSrc}
      alt={alt}
      loading={loading}
      className={className}
      onError={() => {
        if (currentSrc !== fallback) setCurrentSrc(fallback);
      }}
    />
  );
}

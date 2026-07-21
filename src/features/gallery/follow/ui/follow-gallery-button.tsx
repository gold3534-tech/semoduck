"use client";

import { Star } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { requestGalleryFollowToggle } from "../api/toggle-gallery-follow";

export function FollowGalleryButton({
  slug,
  initialFollowed
}: {
  slug: string;
  initialFollowed: boolean;
}) {
  const router = useRouter();
  const [followed, setFollowed] = useState(initialFollowed);
  const [loading, setLoading] = useState(false);

  async function toggle() {
    setLoading(true);

    try {
      const { response, data } = await requestGalleryFollowToggle(slug);
      if (response.status === 401) {
        router.push(`/login?next=/galleries/${slug}`);
        return;
      }
      if (!response.ok || !("followed" in data)) {
        alert("error" in data ? data.error : "처리하지 못했습니다.");
        return;
      }

      setFollowed(data.followed);
      router.refresh();
    } catch {
      alert("처리하지 못했습니다.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Button
      variant={followed ? "primary" : "secondary"}
      onClick={toggle}
      disabled={loading}
    >
      <Star size={16} fill={followed ? "currentColor" : "none"} />
      {followed ? "자주가는 갤러리" : "자주가는 갤러리 추가"}
    </Button>
  );
}

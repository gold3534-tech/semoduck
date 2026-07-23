"use client";

import { RouteError } from "@/components/route-error";

export default function PostsError({ reset }: { error: Error; reset: () => void }) {
  return <RouteError title="게시글을 불러오지 못했어요" reset={reset} />;
}

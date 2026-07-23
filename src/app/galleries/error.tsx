"use client";

import { RouteError } from "@/components/route-error";

export default function GalleriesError({ reset }: { error: Error; reset: () => void }) {
  return <RouteError title="갤러리를 불러오지 못했어요" reset={reset} />;
}

"use client";

import { RouteError } from "@/components/route-error";

export default function GoodsError({ reset }: { error: Error; reset: () => void }) {
  return <RouteError title="굿즈를 불러오지 못했어요" reset={reset} />;
}

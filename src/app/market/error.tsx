"use client";

import { RouteError } from "@/components/route-error";

export default function MarketError({ reset }: { error: Error; reset: () => void }) {
  return <RouteError title="거래 게시판을 불러오지 못했어요" reset={reset} />;
}

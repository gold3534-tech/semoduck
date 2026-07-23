"use client";

import { RouteError } from "@/components/route-error";

export default function AppError({ reset }: { error: Error; reset: () => void }) {
  return <RouteError title="페이지를 불러오지 못했어요" reset={reset} />;
}

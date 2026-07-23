"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTransition } from "react";

type RouteErrorProps = {
  title: string;
  description?: string;
  reset: () => void;
};

export function RouteError({ title, description = "잠시 후 다시 시도해 주세요.", reset }: RouteErrorProps) {
  const router = useRouter();
  const [isRetrying, startRetry] = useTransition();

  const handleRetry = () => {
    startRetry(() => {
      reset();
      router.refresh();
    });
  };

  return (
    <main className="relative z-10 mx-auto flex min-h-[50vh] max-w-3xl flex-col items-center justify-center gap-4 px-4 text-center">
      <h1 className="text-2xl font-bold text-slate-900">{title}</h1>
      <p className="text-sm text-slate-600">{description}</p>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={handleRetry}
          disabled={isRetrying}
          className="pointer-events-auto rounded-full bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-700 disabled:cursor-wait disabled:opacity-60"
        >
          {isRetrying ? "다시 불러오는 중..." : "다시 시도"}
        </button>
        <Link
          href="/"
          className="pointer-events-auto rounded-full border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
        >
          홈으로
        </Link>
      </div>
    </main>
  );
}

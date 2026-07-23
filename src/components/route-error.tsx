"use client";

type RouteErrorProps = {
  title: string;
  description?: string;
  reset: () => void;
};

export function RouteError({ title, description = "잠시 후 다시 시도해 주세요.", reset }: RouteErrorProps) {
  return (
    <main className="mx-auto flex min-h-[50vh] max-w-3xl flex-col items-center justify-center gap-4 px-4 text-center">
      <h1 className="text-2xl font-bold text-slate-900">{title}</h1>
      <p className="text-sm text-slate-600">{description}</p>
      <button type="button" onClick={reset} className="rounded-full bg-slate-900 px-5 py-2 text-sm font-semibold text-white">
        다시 시도
      </button>
    </main>
  );
}

export function RouteLoading({ label }: { label: string }) {
  return (
    <main className="space-y-4" aria-busy="true" aria-label={`${label} 불러오는 중`}>
      <div className="h-40 animate-pulse rounded-2xl bg-slate-100" />
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }, (_, index) => (
          <div key={index} className="h-56 animate-pulse rounded-2xl bg-slate-100" />
        ))}
      </div>
    </main>
  );
}

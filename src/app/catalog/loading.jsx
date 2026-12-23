export default function CatalogLoading() {
  return (
    <div className="mx-auto flex min-h-screen w-full max-w-7xl flex-col gap-8 px-4 py-10 sm:px-6 lg:px-8">
      <div className="h-36 animate-pulse rounded-3xl border border-border bg-muted/50" />
      <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
        <div className="h-96 animate-pulse rounded-2xl border border-border bg-muted/50" />
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="h-80 animate-pulse rounded-2xl border border-border bg-muted/50"
            />
          ))}
        </div>
      </div>
    </div>
  );
}
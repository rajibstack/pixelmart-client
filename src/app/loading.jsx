import { Sparkles } from "lucide-react";

export default function GlobalLoading() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4 text-foreground">
      <div className="flex flex-col items-center gap-4 rounded-3xl border border-border bg-card px-8 py-7 shadow-xs">
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[image:var(--brand-gradient)] text-white">
          <Sparkles className="h-5 w-5 animate-pulse" />
        </div>
        <div className="text-center">
          <p className="text-base font-extrabold tracking-tight text-foreground">
            PixelMart
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Loading digital assets...
          </p>
        </div>
        <div className="h-1.5 w-44 overflow-hidden rounded-full bg-muted">
          <div className="h-full w-1/2 animate-pulse rounded-full bg-primary" />
        </div>
      </div>
    </div>
  );
}
import Link from "next/link";
import { Compass } from "lucide-react";
import { Button } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4 text-foreground">
      <div className="flex w-full max-w-md flex-col items-center gap-4 rounded-3xl border border-border bg-card p-8 text-center shadow-xs">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-muted text-primary">
          <Compass className="h-6 w-6" />
        </div>
        <div className="space-y-1.5">
          <p className="font-mono text-xs font-semibold uppercase text-muted-foreground">
            404
          </p>
          <h1 className="text-xl font-extrabold tracking-tight text-foreground">
            Page not found
          </h1>
          <p className="text-sm leading-relaxed text-muted-foreground">
            The digital asset or route you are looking for does not exist.
          </p>
        </div>
        <div className="mt-2 flex items-center gap-2.5">
          <Link href="/catalog">
            <Button className="h-10 px-4">Browse Catalog</Button>
          </Link>
          <Link href="/">
            <Button variant="secondary" className="h-10 px-4">
              Home
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
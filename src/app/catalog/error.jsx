"use client";

import { useEffect } from "react";
import Link from "next/link";
import { PackageOpen, RotateCcw } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/Button";

export default function CatalogError({ error, reset }) {
  useEffect(() => {
    console.error("Catalog error boundary:", error);
  }, [error]);

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <Navbar />

      <main className="mx-auto flex w-full max-w-7xl flex-1 items-center justify-center px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex w-full max-w-lg flex-col items-center gap-4 rounded-3xl border border-dashed border-border bg-card px-6 py-14 text-center">
          <PackageOpen className="h-10 w-10 text-muted-foreground" />
          <div className="space-y-1.5">
            <h1 className="text-xl font-extrabold tracking-tight text-foreground">
              Catalog failed to load
            </h1>
            <p className="text-sm leading-relaxed text-muted-foreground">
              {error?.message ||
                "Could not load marketplace assets or AI recommendations."}
            </p>
          </div>
          <div className="mt-2 flex flex-wrap items-center justify-center gap-2.5">
            <Button type="button" onClick={() => reset()} className="h-9 gap-1.5 px-4">
              <RotateCcw className="h-4 w-4" />
              Retry Catalog
            </Button>
            <Link href="/">
              <Button type="button" variant="secondary" className="h-9 px-4">
                Go Home
              </Button>
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
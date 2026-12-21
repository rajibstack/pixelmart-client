"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Sparkles, ArrowRight, Layers, Code2, Palette } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/Button";

const featuredCategories = [
  {
    title: "UI Kits & Design Systems",
    tag: "FIGMA / TOKENS",
    count: "140+ assets",
    icon: Palette,
  },
  {
    title: "Next.js & SaaS Starters",
    tag: "APP ROUTER",
    count: "85+ templates",
    icon: Code2,
  },
  {
    title: "Icon & Brand Packs",
    tag: "SVG / VECTOR",
    count: "210+ packs",
    icon: Layers,
  },
];

export default function Home() {
  const router = useRouter();

  function handleSearch(query) {
    router.push(query ? `/catalog?q=${encodeURIComponent(query)}` : "/catalog");
  }

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <Navbar onSearch={handleSearch} />

      <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-12 px-4 py-12 sm:px-6 lg:px-8">
        <section className="rounded-3xl border border-border bg-muted/50 px-6 py-12 sm:px-12">
          <div className="max-w-2xl space-y-5">
            <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 font-mono text-xs font-medium text-muted-foreground">
              <Sparkles className="h-3.5 w-3.5 text-primary" />
              <span>Digital Product Marketplace</span>
            </div>
            <h1 className="text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl">
              Ship faster with{" "}
              <span className="bg-[image:var(--brand-gradient)] bg-clip-text text-transparent">
                production-ready
              </span>{" "}
              digital assets.
            </h1>
            <p className="text-base leading-relaxed text-muted-foreground sm:text-lg">
              Discover UI kits, Next.js starters, and design systems with instant
              licensing and Stripe checkout.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <Link href="/catalog">
                <Button className="h-11 px-5">
                  Explore Catalog
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="/sell">
                <Button variant="secondary" className="h-11 px-5">
                  Start Selling
                </Button>
              </Link>
            </div>
          </div>
        </section>

        <section className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {featuredCategories.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.title}
                href="/catalog"
                className="group rounded-2xl border border-border bg-card p-6 transition hover:border-primary/40 hover:shadow-md"
              >
                <div className="mb-4 flex items-center justify-between">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent text-primary">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="font-mono text-xs text-muted-foreground">
                    {item.tag}
                  </span>
                </div>
                <h2 className="text-lg font-bold text-foreground group-hover:text-primary">
                  {item.title}
                </h2>
                <p className="mt-1 font-mono text-xs text-muted-foreground">
                  {item.count}
                </p>
              </Link>
            );
          })}
        </section>
      </main>

      <Footer />
    </div>
  );
}
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Search,
  ArrowUpRight,
  Layers,
  LayoutTemplate,
  Code2,
  Palette,
  Box,
  Sparkles,
  FileCode2,
  ShieldCheck,
  AlertCircle,
  RotateCcw,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

const API_BASE = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000").replace(
  /\/+$/,
  ""
);

const DEFAULT_CATEGORIES = [
  {
    slug: "ui-kits",
    name: "UI Kits & Design Systems",
    description: "Figma, Tailwind, and component libraries ready for production interfaces.",
    icon: LayoutTemplate,
    featured: true,
    tag: "Design",
  },
  {
    slug: "nextjs-templates",
    name: "Next.js & React Templates",
    description: "App Router starters, SaaS boilerplates, and full-stack storefronts.",
    icon: Code2,
    featured: true,
    tag: "Code",
  },
  {
    slug: "illustrations",
    name: "Illustrations & Vectors",
    description: "Scalable SVG scenes, editorial artwork, and brand icon packs.",
    icon: Palette,
    featured: false,
    tag: "Graphics",
  },
  {
    slug: "3d-assets",
    name: "3D Models & Mockups",
    description: "Device mockups, Blender scenes, and studio-lit product renders.",
    icon: Box,
    featured: true,
    tag: "3D",
  },
  {
    slug: "prompts-ai",
    name: "AI Workflows & Prompts",
    description: "Structured prompt packs, automation blueprints, and agent templates.",
    icon: Sparkles,
    featured: false,
    tag: "AI",
  },
  {
    slug: "scripts-plugins",
    name: "Scripts, APIs & Utilities",
    description: "Auth helpers, webhook handlers, CLI tools, and developer utilities.",
    icon: FileCode2,
    featured: false,
    tag: "DevTools",
  },
];

function normalizeCategories(payload) {
  const raw =
    payload?.categories ??
    payload?.data?.categories ??
    payload?.data ??
    [];
  if (!Array.isArray(raw) || raw.length === 0) return null;

  return raw.map((item, idx) => {
    const name = item?.name || item?.title || `Category ${idx + 1}`;
    const slug =
      item?.slug ||
      String(name)
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");
    const fallback = DEFAULT_CATEGORIES[idx % DEFAULT_CATEGORIES.length];

    return {
      slug,
      name,
      description: item?.description || fallback.description,
      count:
        typeof item?.count === "number"
          ? item.count
          : typeof item?.productCount === "number"
            ? item.productCount
            : null,
      featured: Boolean(item?.featured ?? fallback.featured),
      tag: item?.tag || fallback.tag,
      icon: fallback.icon,
    };
  });
}

export default function CategoriesPage() {
  const [categories, setCategories] = useState(() =>
    DEFAULT_CATEGORIES.map((c) => ({ ...c, count: null }))
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [filterMode, setFilterMode] = useState("all"); // all | featured
  const [sortBy, setSortBy] = useState("featured"); // featured | name | count

  async function loadCategories(signal) {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`${API_BASE}/api/categories`, {
        cache: "no-store",
        signal,
      });
      if (!res.ok) {
        throw new Error("Live category endpoint unavailable; showing curated catalog.");
      }
      const data = await res.json().catch(() => ({}));
      const normalized = normalizeCategories(data);
      if (normalized) {
        setCategories(normalized);
      }
    } catch (err) {
      if (err?.name === "AbortError") return;
      setError(err?.message || "Could not load live categories.");
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }

  useEffect(() => {
    const controller = new AbortController();
    loadCategories(controller.signal);
    return () => controller.abort();
  }, []);

  const visibleCategories = useMemo(() => {
    const q = search.trim().toLowerCase();
    const filtered = categories.filter((cat) => {
      const matchesMode = filterMode === "all" || cat.featured;
      const matchesQuery =
        !q ||
        cat.name.toLowerCase().includes(q) ||
        cat.description.toLowerCase().includes(q) ||
        cat.tag.toLowerCase().includes(q);
      return matchesMode && matchesQuery;
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === "name") return a.name.localeCompare(b.name);
      if (sortBy === "count") return (b.count ?? -1) - (a.count ?? -1);
      return Number(b.featured) - Number(a.featured) || a.name.localeCompare(b.name);
    });
  }, [categories, search, filterMode, sortBy]);

  const totalAssets = useMemo(
    () => categories.reduce((sum, c) => sum + (typeof c.count === "number" ? c.count : 0), 0),
    [categories]
  );

  return (
    <main className="mx-auto w-full max-w-6xl min-w-0 space-y-7 px-4 py-8 sm:px-6 sm:py-10">
      <section className="rounded-3xl border border-border bg-card p-6 shadow-xs sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-5">
          <div className="min-w-0 max-w-2xl space-y-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="secondary" className="font-mono text-[11px] uppercase">
                Marketplace Taxonomy
              </Badge>
              <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                <ShieldCheck className="h-3.5 w-3.5 text-primary" />
                Verified digital licenses
              </span>
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
              Browse Categories
            </h1>
            <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
              Explore curated templates, UI systems, 3D mockups, and developer utilities—filtered
              directly into the catalog.
            </p>
          </div>

          <div className="flex shrink-0 flex-wrap gap-2.5">
            <Link href="/catalog">
              <Button variant="secondary" className="h-10 px-4 text-xs">
                Full Catalog
                <ArrowUpRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link href="/dashboard/seller/products/add">
              <Button className="h-10 px-4 text-xs">Publish Asset</Button>
            </Link>
          </div>
        </div>

        <div className="mt-6 grid gap-4 border-t border-border pt-6 sm:grid-cols-3">
          <div className="rounded-2xl border border-border bg-background p-4">
            <p className="text-xs font-medium text-muted-foreground">Active Categories</p>
            <p className="mt-1 text-2xl font-extrabold text-foreground">
              {categories.length}
            </p>
          </div>
          <div className="rounded-2xl border border-border bg-background p-4">
            <p className="text-xs font-medium text-muted-foreground">Featured Collections</p>
            <p className="mt-1 text-2xl font-extrabold text-foreground">
              {categories.filter((c) => c.featured).length}
            </p>
          </div>
          <div className="rounded-2xl border border-border bg-background p-4">
            <p className="text-xs font-medium text-muted-foreground">Indexed Assets</p>
            <p className="mt-1 text-2xl font-extrabold text-primary">
              {totalAssets > 0 ? totalAssets : "Live"}
            </p>
          </div>
        </div>
      </section>

      <section className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-border bg-card p-4 shadow-xs sm:p-5">
        <div className="relative min-w-0 flex-1 sm:max-w-sm">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search categories or tags..."
            className="h-10 w-full rounded-xl border border-border bg-background pl-10 pr-3.5 text-sm text-foreground outline-none focus:border-primary"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex rounded-xl border border-border bg-background p-1">
            <button
              type="button"
              onClick={() => setFilterMode("all")}
              className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                filterMode === "all"
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              All
            </button>
            <button
              type="button"
              onClick={() => setFilterMode("featured")}
              className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                filterMode === "featured"
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Featured
            </button>
          </div>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="h-10 rounded-xl border border-border bg-background px-3.5 text-xs font-medium text-foreground outline-none focus:border-primary"
          >
            <option value="featured">Sort: Featured</option>
            <option value="name">Sort: Name (A–Z)</option>
            <option value="count">Sort: Most Assets</option>
          </select>
        </div>
      </section>

      {error && !loading && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-500/30 bg-amber-500/10 px-4 py-3.5 text-xs text-foreground">
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0 text-amber-600" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={() => loadCategories()}
            className="inline-flex cursor-pointer items-center gap-1 font-semibold text-primary hover:underline"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Retry
          </button>
        </div>
      )}

      {loading ? (
        <section className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="h-52 animate-pulse rounded-3xl border border-border bg-card p-6"
            />
          ))}
        </section>
      ) : visibleCategories.length === 0 ? (
        <section className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-border bg-card px-6 py-16 text-center">
          <Layers className="mb-3 h-10 w-10 text-muted-foreground" />
          <h2 className="text-base font-bold text-foreground">No matching categories</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Try clearing your search query or switching back to All categories.
          </p>
          <Button
            type="button"
            variant="secondary"
            onClick={() => {
              setSearch("");
              setFilterMode("all");
            }}
            className="mt-4 h-9 px-4 text-xs"
          >
            Reset Filters
          </Button>
        </section>
      ) : (
        <section className="grid min-w-0 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {visibleCategories.map((cat) => {
            const Icon = cat.icon || Layers;
            return (
              <Link
                key={cat.slug}
                href={`/catalog?category=${encodeURIComponent(cat.slug)}`}
                className="group flex min-w-0 flex-col justify-between rounded-3xl border border-border bg-card p-6 shadow-xs transition hover:-translate-y-0.5 hover:border-primary"
              >
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-accent text-primary">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="flex items-center gap-1.5">
                      {cat.featured && (
                        <Badge variant="secondary" className="text-[10px] uppercase">
                          Featured
                        </Badge>
                      )}
                      <span className="rounded-full border border-border bg-background px-2.5 py-0.5 font-mono text-[11px] text-muted-foreground">
                        {cat.tag}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <h2 className="text-lg font-bold text-foreground group-hover:text-primary">
                      {cat.name}
                    </h2>
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      {cat.description}
                    </p>
                  </div>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-border pt-4 text-xs">
                  <span className="font-mono text-muted-foreground">
                    {typeof cat.count === "number" ? `${cat.count} assets` : "Explore assets"}
                  </span>
                  <span className="inline-flex items-center gap-1 font-semibold text-primary">
                    View Catalog
                    <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </span>
                </div>
              </Link>
            );
          })}
        </section>
      )}
    </main>
  );
}
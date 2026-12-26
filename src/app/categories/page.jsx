"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Search,
  ArrowUpRight,
  Layers,
  LayoutTemplate,
  FileCode2,
  Code2,
  Palette,
  Sparkles,
  BookOpen,
  ShieldCheck,
  Menu,
  X,
} from "lucide-react";
import { Logo } from "@/components/layout/Logo";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

const API_BASE = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
).replace(/\/+$/, "");

const CATALOG_CATEGORIES = [
  {
    slug: "ui-kits",
    name: "UI Kits",
    description:
      "Design systems, Figma kits, and Tailwind component libraries ready for production.",
    icon: LayoutTemplate,
    featured: true,
    tag: "Design",
  },
  {
    slug: "templates",
    name: "Templates",
    description:
      "Landing pages, storefronts, dashboards, and full website starters.",
    icon: FileCode2,
    featured: true,
    tag: "Web",
  },
  {
    slug: "source-code",
    name: "Source Code",
    description:
      "Full-stack boilerplates, APIs, scripts, and starter repositories.",
    icon: Code2,
    featured: true,
    tag: "Code",
  },
  {
    slug: "graphics",
    name: "Graphics",
    description:
      "Mockups, social kits, print assets, and visual marketing packs.",
    icon: Palette,
    featured: false,
    tag: "Visuals",
  },
  {
    slug: "icons",
    name: "Icons",
    description:
      "Consistent vector icon sets, line icons, and interface glyphs.",
    icon: Sparkles,
    featured: false,
    tag: "Vectors",
  },
  {
    slug: "e-books",
    name: "E-Books",
    description:
      "Technical guides, playbooks, architecture notes, and handbooks.",
    icon: BookOpen,
    featured: false,
    tag: "Guides",
  },
];

function toSlug(value = "") {
  return String(value)
    .toLowerCase()
    .trim()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function formatCategoryName(raw = "") {
  const cleaned = String(raw).trim();
  if (!cleaned) return "";
  const matched = CATALOG_CATEGORIES.find(
    (c) =>
      toSlug(c.name) === toSlug(cleaned) ||
      c.slug === toSlug(cleaned) ||
      c.name.toLowerCase() === cleaned.toLowerCase()
  );
  if (matched) return matched.name;
  return cleaned
    .replace(/[-_]+/g, " ")
    .replace(/\b\w/g, (ch) => ch.toUpperCase());
}

function extractProducts(payload) {
  if (Array.isArray(payload?.products)) return payload.products;
  if (Array.isArray(payload?.data?.products)) return payload.data.products;
  if (Array.isArray(payload?.data)) return payload.data;
  return [];
}

function extractCategories(payload) {
  const raw =
    payload?.categories ?? payload?.data?.categories ?? payload?.data ?? [];
  return Array.isArray(raw) ? raw : [];
}

function SiteHeader() {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = [
    { href: "/", label: "Home" },
    { href: "/catalog", label: "Catalog" },
    { href: "/categories", label: "Categories", active: true },
    { href: "/dashboard", label: "Dashboard" },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex items-center gap-8">
          <Logo />
          <nav
            aria-label="Main navigation"
            className="hidden items-center gap-6 md:flex"
          >
            {navLinks.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`text-sm font-medium transition ${
                  item.active
                    ? "text-primary"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="hidden items-center gap-2.5 md:flex">
          <Link href="/login">
            <Button variant="secondary" className="h-9 px-4 text-xs">
              Sign In
            </Button>
          </Link>
          <Link href="/dashboard/seller/products/add">
            <Button className="h-9 px-4 text-xs">Publish Asset</Button>
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Toggle navigation menu"
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-border text-foreground md:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-border bg-background px-4 py-4 md:hidden">
          <div className="flex flex-col gap-2">
            {navLinks.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`rounded-xl px-3 py-2 text-sm font-medium ${
                  item.active
                    ? "bg-accent text-primary"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                {item.label}
              </Link>
            ))}
            <div className="mt-2 flex gap-2 border-t border-border pt-2">
              <Link
                href="/login"
                className="flex-1"
                onClick={() => setMobileOpen(false)}
              >
                <Button variant="secondary" className="h-9 w-full text-xs">
                  Sign In
                </Button>
              </Link>
              <Link
                href="/dashboard/seller/products/add"
                className="flex-1"
                onClick={() => setMobileOpen(false)}
              >
                <Button className="h-9 w-full text-xs">Publish Asset</Button>
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

export default function CategoriesPage() {
  const [categories, setCategories] = useState(() =>
    CATALOG_CATEGORIES.map((c) => ({ ...c, count: null }))
  );
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterMode, setFilterMode] = useState("all");
  const [sortBy, setSortBy] = useState("featured");

  useEffect(() => {
    const controller = new AbortController();

    async function loadDynamicCategories() {
      try {
        const [catRes, prodRes] = await Promise.all([
          fetch(`${API_BASE}/api/categories`, {
            cache: "no-store",
            signal: controller.signal,
          }).catch(() => null),
          fetch(`${API_BASE}/api/products`, {
            cache: "no-store",
            signal: controller.signal,
          }).catch(() => null),
        ]);

        if (controller.signal.aborted) return;

        const apiCategories = catRes?.ok
          ? extractCategories(await catRes.json().catch(() => ({})))
          : [];
        const products = prodRes?.ok
          ? extractProducts(await prodRes.json().catch(() => ({})))
          : [];

        const countMap = new Map();
        for (const p of products) {
          const status = String(p?.status || "Approved").toLowerCase();
          if (status !== "approved") continue;
          const rawCat = p?.category || p?.categorySlug || "";
          const slug = toSlug(formatCategoryName(rawCat));
          if (!slug) continue;
          countMap.set(slug, (countMap.get(slug) || 0) + 1);
        }

        const mergedMap = new Map();

        for (const base of CATALOG_CATEGORIES) {
          mergedMap.set(base.slug, {
            ...base,
            count: products.length > 0 ? countMap.get(base.slug) ?? 0 : null,
          });
        }

        apiCategories.forEach((item, idx) => {
          const rawName = item?.name || item?.title || "";
          const name = formatCategoryName(rawName);
          const slug = item?.slug ? toSlug(item.slug) : toSlug(name);
          if (!slug || !name) return;

          const existing = mergedMap.get(slug);
          const fallbackIcon =
            CATALOG_CATEGORIES[idx % CATALOG_CATEGORIES.length].icon;

          const apiCount =
            typeof item?.count === "number"
              ? item.count
              : typeof item?.productCount === "number"
                ? item.productCount
                : null;

          mergedMap.set(slug, {
            slug,
            name: existing?.name || name,
            description:
              item?.description ||
              existing?.description ||
              `Browse ${name} digital assets in the marketplace catalog.`,
            icon: existing?.icon || fallbackIcon,
            featured: Boolean(item?.featured ?? existing?.featured ?? false),
            tag: item?.tag || existing?.tag || name,
            count: countMap.has(slug) ? countMap.get(slug) : apiCount,
          });
        });

        for (const p of products) {
          const status = String(p?.status || "Approved").toLowerCase();
          if (status !== "approved") continue;
          const rawCat = p?.category || p?.categorySlug || "";
          const name = formatCategoryName(rawCat);
          const slug = toSlug(name);
          if (!slug || mergedMap.has(slug)) continue;

          mergedMap.set(slug, {
            slug,
            name,
            description: `Browse ${name} assets available in PixelMart.`,
            icon: Layers,
            featured: false,
            tag: name,
            count: countMap.get(slug) ?? 1,
          });
        }

        setCategories(Array.from(mergedMap.values()));
      } catch (err) {
        if (err?.name !== "AbortError" && !controller.signal.aborted) {
          setCategories(CATALOG_CATEGORIES.map((c) => ({ ...c, count: null })));
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    loadDynamicCategories();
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
      return (
        Number(b.featured) - Number(a.featured) || a.name.localeCompare(b.name)
      );
    });
  }, [categories, search, filterMode, sortBy]);

  const totalAssets = useMemo(
    () =>
      categories.reduce(
        (sum, c) => sum + (typeof c.count === "number" ? c.count : 0),
        0
      ),
    [categories]
  );

  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteHeader />

      <main className="mx-auto w-full max-w-6xl min-w-0 space-y-7 px-4 py-8 sm:px-6 sm:py-10">
        <section className="rounded-3xl border border-border bg-card p-6 shadow-xs sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-5">
            <div className="min-w-0 max-w-2xl space-y-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <Badge
                  variant="secondary"
                  className="font-mono text-[11px] uppercase"
                >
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
                Explore UI Kits, Templates, Source Code, Graphics, Icons, and
                E-Books—filtered directly into the catalog.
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
              <p className="text-xs font-medium text-muted-foreground">
                Active Categories
              </p>
              <p className="mt-1 text-2xl font-extrabold text-foreground">
                {categories.length}
              </p>
            </div>
            <div className="rounded-2xl border border-border bg-background p-4">
              <p className="text-xs font-medium text-muted-foreground">
                Featured Collections
              </p>
              <p className="mt-1 text-2xl font-extrabold text-foreground">
                {categories.filter((c) => c.featured).length}
              </p>
            </div>
            <div className="rounded-2xl border border-border bg-background p-4">
              <p className="text-xs font-medium text-muted-foreground">
                Indexed Assets
              </p>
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
            <h2 className="text-base font-bold text-foreground">
              No matching categories
            </h2>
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
                  href={`/catalog?category=${encodeURIComponent(cat.name)}`}
                  className="group flex min-w-0 flex-col justify-between rounded-3xl border border-border bg-card p-6 shadow-xs transition hover:-translate-y-0.5 hover:border-primary"
                >
                  <div className="space-y-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-accent text-primary">
                        <Icon className="h-5 w-5" />
                      </div>
                      <div className="flex items-center gap-1.5">
                        {cat.featured && (
                          <Badge
                            variant="secondary"
                            className="text-[10px] uppercase"
                          >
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
                      {typeof cat.count === "number"
                        ? `${cat.count} assets`
                        : "Explore assets"}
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
    </div>
  );
}
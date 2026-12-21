"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Search,
  SlidersHorizontal,
  Star,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  PackageOpen,
  RotateCcw,
} from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const categories = [
  "All",
  "UI Kits",
  "Templates",
  "Source Code",
  "Graphics",
  "Icons",
  "E-Books",
];

const fileTypes = ["All", "FIG", "ZIP", "TSX", "SVG", "PDF"];

const fallbackProducts = [
  {
    _id: "pm-101",
    title: "SaaS Analytics UI Kit",
    category: "UI Kits",
    price: 49,
    discountPrice: 39,
    sellerName: "Studio Nova",
    rating: 4.9,
    fileType: "FIG",
    totalSales: 310,
    createdAt: "2026-12-10",
    thumbnail: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&q=80",
    tags: ["dashboard", "saas", "figma"],
  },
  {
    _id: "pm-102",
    title: "Next.js App Router Starter",
    category: "Templates",
    price: 79,
    discountPrice: null,
    sellerName: "CodeCraft",
    rating: 4.8,
    fileType: "ZIP",
    totalSales: 245,
    createdAt: "2026-12-14",
    thumbnail: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&q=80",
    tags: ["nextjs", "tailwind", "auth"],
  },
  {
    _id: "pm-103",
    title: "Minimal Vector Icon Pack",
    category: "Icons",
    price: 19,
    discountPrice: 12,
    sellerName: "LineGrid",
    rating: 4.7,
    fileType: "SVG",
    totalSales: 520,
    createdAt: "2026-11-28",
    thumbnail: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&q=80",
    tags: ["icons", "svg", "vector"],
  },
  {
    _id: "pm-104",
    title: "3D Gradient Shape Pack",
    category: "Graphics",
    price: 29,
    discountPrice: null,
    sellerName: "PixelForge",
    rating: 4.6,
    fileType: "ZIP",
    totalSales: 180,
    createdAt: "2026-12-05",
    thumbnail: "https://images.unsplash.com/photo-1634017839464-5c339ebe3cb4?w=800&q=80",
    tags: ["3d", "gradients", "assets"],
  },
  {
    _id: "pm-105",
    title: "React Component Primitives",
    category: "Source Code",
    price: 59,
    discountPrice: 44,
    sellerName: "DevKit Lab",
    rating: 4.9,
    fileType: "TSX",
    totalSales: 195,
    createdAt: "2026-12-16",
    thumbnail: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=800&q=80",
    tags: ["react", "components", "ui"],
  },
  {
    _id: "pm-106",
    title: "Design Systems Handbook",
    category: "E-Books",
    price: 24,
    discountPrice: null,
    sellerName: "AuthPress",
    rating: 4.5,
    fileType: "PDF",
    totalSales: 130,
    createdAt: "2026-11-20",
    thumbnail: "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=800&q=80",
    tags: ["ebook", "tokens", "ux"],
  },
];

function applyLocalFilters(items, params) {
  const q = params.q.trim().toLowerCase();
  let list = items.filter((item) => {
    const matchesQ =
      !q ||
      item.title.toLowerCase().includes(q) ||
      item.sellerName.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q) ||
      (item.tags || []).some((t) => t.toLowerCase().includes(q));

    const matchesCategory =
      params.category === "All" || item.category === params.category;

    const effectivePrice = item.discountPrice ?? item.price;
    const minOk = !params.minPrice || effectivePrice >= Number(params.minPrice);
    const maxOk = !params.maxPrice || effectivePrice <= Number(params.maxPrice);
    const ratingOk = !params.rating || item.rating >= Number(params.rating);
    const fileOk =
      params.fileType === "All" || item.fileType === params.fileType;

    return matchesQ && matchesCategory && minOk && maxOk && ratingOk && fileOk;
  });

  if (params.sort === "price_asc") {
    list = [...list].sort(
      (a, b) => (a.discountPrice ?? a.price) - (b.discountPrice ?? b.price)
    );
  } else if (params.sort === "price_desc") {
    list = [...list].sort(
      (a, b) => (b.discountPrice ?? b.price) - (a.discountPrice ?? a.price)
    );
  } else if (params.sort === "newest") {
    list = [...list].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  } else {
    list = [...list].sort((a, b) => b.totalSales - a.totalSales);
  }

  const pageSize = 6;
  const total = list.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const currentPage = Math.min(Math.max(1, Number(params.page) || 1), totalPages);
  const start = (currentPage - 1) * pageSize;

  return {
    products: list.slice(start, start + pageSize),
    total,
    page: currentPage,
    totalPages,
  };
}

function CatalogContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const currentQuery = {
    q: searchParams.get("q") || "",
    category: searchParams.get("category") || "All",
    minPrice: searchParams.get("minPrice") || "",
    maxPrice: searchParams.get("maxPrice") || "",
    rating: searchParams.get("rating") || "",
    fileType: searchParams.get("fileType") || "All",
    sort: searchParams.get("sort") || "popular",
    page: searchParams.get("page") || "1",
  };

  const [searchInput, setSearchInput] = useState(currentQuery.q);
  const [products, setProducts] = useState([]);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    totalPages: 1,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setSearchInput(currentQuery.q);
  }, [currentQuery.q]);

  function updateQuery(nextValues) {
    const merged = { ...currentQuery, ...nextValues };
    const sp = new URLSearchParams();
    if (merged.q.trim()) sp.set("q", merged.q.trim());
    if (merged.category && merged.category !== "All") sp.set("category", merged.category);
    if (merged.minPrice) sp.set("minPrice", merged.minPrice);
    if (merged.maxPrice) sp.set("maxPrice", merged.maxPrice);
    if (merged.rating) sp.set("rating", merged.rating);
    if (merged.fileType && merged.fileType !== "All") sp.set("fileType", merged.fileType);
    if (merged.sort && merged.sort !== "popular") sp.set("sort", merged.sort);
    if (merged.page && merged.page !== "1") sp.set("page", String(merged.page));
    const qs = sp.toString();
    router.push(qs ? `/catalog?${qs}` : "/catalog");
  }

  useEffect(() => {
    let active = true;

    async function fetchCatalog() {
      setLoading(true);
      try {
        const sp = new URLSearchParams();
        if (currentQuery.q) sp.set("q", currentQuery.q);
        if (currentQuery.category !== "All") sp.set("category", currentQuery.category);
        if (currentQuery.minPrice) sp.set("minPrice", currentQuery.minPrice);
        if (currentQuery.maxPrice) sp.set("maxPrice", currentQuery.maxPrice);
        if (currentQuery.rating) sp.set("rating", currentQuery.rating);
        if (currentQuery.fileType !== "All") sp.set("fileType", currentQuery.fileType);
        if (currentQuery.sort) sp.set("sort", currentQuery.sort);
        sp.set("page", currentQuery.page);
        sp.set("limit", "6");

        const res = await fetch(`${API_BASE}/api/products?${sp.toString()}`);
        if (!res.ok) throw new Error("API unavailable");
        const data = await res.json();
        if (!active) return;

        if (Array.isArray(data?.products)) {
          setProducts(data.products);
          setPagination({
            total: data.total ?? data.products.length,
            page: data.page ?? Number(currentQuery.page),
            totalPages: data.totalPages ?? 1,
          });
          return;
        }
        throw new Error("Invalid payload");
      } catch {
        if (!active) return;
        const local = applyLocalFilters(fallbackProducts, currentQuery);
        setProducts(local.products);
        setPagination({
          total: local.total,
          page: local.page,
          totalPages: local.totalPages,
        });
      } finally {
        if (active) setLoading(false);
      }
    }

    fetchCatalog();
    return () => {
      active = false;
    };
  }, [
    currentQuery.q,
    currentQuery.category,
    currentQuery.minPrice,
    currentQuery.maxPrice,
    currentQuery.rating,
    currentQuery.fileType,
    currentQuery.sort,
    currentQuery.page,
  ]);

  function handleSearchSubmit(e) {
    e.preventDefault();
    updateQuery({ q: searchInput, page: "1" });
  }

  function handleReset() {
    setSearchInput("");
    router.push("/catalog");
  }

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <Navbar
        onSearch={(q) => updateQuery({ q, page: "1" })}
      />

      <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-8 px-4 py-10 sm:px-6 lg:px-8">
        <section className="flex flex-col justify-between gap-5 rounded-3xl border border-border bg-muted/40 p-6 sm:p-8 lg:flex-row lg:items-end">
          <div className="space-y-2">
            <Badge variant="secondary" className="font-mono text-[11px] uppercase">
              Marketplace Catalog
            </Badge>
            <h1 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
              Explore{" "}
              <span className="bg-[image:var(--brand-gradient)] bg-clip-text text-transparent">
                Digital Assets
              </span>
            </h1>
            <p className="text-sm text-muted-foreground">
              {pagination.total} approved products available with instant commercial
              licensing.
            </p>
          </div>

          <form
            onSubmit={handleSearchSubmit}
            className="flex w-full max-w-md items-center gap-2"
          >
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search templates, UI kits, tags..."
                className="h-10 bg-card pl-9"
              />
            </div>
            <Button type="submit" className="h-10 px-4">
              Search
            </Button>
          </form>
        </section>

        <section className="grid gap-6 lg:grid-cols-[260px_1fr]">
          <aside className="h-fit space-y-5 rounded-2xl border border-border bg-card p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-bold text-foreground">
                <SlidersHorizontal className="h-4 w-4 text-primary" />
                <span>Filters</span>
              </div>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-muted-foreground hover:text-primary"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </button>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase text-muted-foreground">
                Category
              </label>
              <select
                value={currentQuery.category}
                onChange={(e) => updateQuery({ category: e.target.value, page: "1" })}
                className="h-10 w-full rounded-[var(--radius)] border border-border bg-background px-3 text-sm text-foreground"
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase text-muted-foreground">
                File Type
              </label>
              <select
                value={currentQuery.fileType}
                onChange={(e) => updateQuery({ fileType: e.target.value, page: "1" })}
                className="h-10 w-full rounded-[var(--radius)] border border-border bg-background px-3 text-sm text-foreground"
              >
                {fileTypes.map((ft) => (
                  <option key={ft} value={ft}>
                    {ft}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase text-muted-foreground">
                  Min ($)
                </label>
                <Input
                  type="number"
                  min="0"
                  value={currentQuery.minPrice}
                  onChange={(e) => updateQuery({ minPrice: e.target.value, page: "1" })}
                  placeholder="0"
                  className="h-10"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase text-muted-foreground">
                  Max ($)
                </label>
                <Input
                  type="number"
                  min="0"
                  value={currentQuery.maxPrice}
                  onChange={(e) => updateQuery({ maxPrice: e.target.value, page: "1" })}
                  placeholder="200"
                  className="h-10"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase text-muted-foreground">
                Minimum Rating
              </label>
              <select
                value={currentQuery.rating}
                onChange={(e) => updateQuery({ rating: e.target.value, page: "1" })}
                className="h-10 w-full rounded-[var(--radius)] border border-border bg-background px-3 text-sm text-foreground"
              >
                <option value="">Any rating</option>
                <option value="4.8">4.8+ stars</option>
                <option value="4.5">4.5+ stars</option>
                <option value="4.0">4.0+ stars</option>
              </select>
            </div>
          </aside>

          <div className="flex flex-col gap-6">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card px-4 py-3">
              <p className="text-xs text-muted-foreground">
                Page <span className="font-semibold text-foreground">{pagination.page}</span> of{" "}
                <span className="font-semibold text-foreground">{pagination.totalPages}</span>
              </p>

              <div className="flex items-center gap-2">
                <label htmlFor="catalog-sort" className="text-xs text-muted-foreground">
                  Sort by:
                </label>
                <select
                  id="catalog-sort"
                  value={currentQuery.sort}
                  onChange={(e) => updateQuery({ sort: e.target.value, page: "1" })}
                  className="h-9 rounded-[var(--radius)] border border-border bg-background px-3 text-xs font-medium text-foreground"
                >
                  <option value="popular">Best Selling</option>
                  <option value="newest">Recently Added</option>
                  <option value="price_asc">Price: Low to High</option>
                  <option value="price_desc">Price: High to Low</option>
                </select>
              </div>
            </div>

            {loading ? (
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {Array.from({ length: 6 }).map((_, idx) => (
                  <div
                    key={idx}
                    className="h-80 animate-pulse rounded-2xl border border-border bg-muted/60"
                  />
                ))}
              </div>
            ) : products.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-border bg-card px-6 py-16 text-center">
                <PackageOpen className="mb-3 h-10 w-10 text-muted-foreground" />
                <h2 className="text-lg font-bold text-foreground">No matching assets</h2>
                <p className="mt-1 max-w-sm text-sm text-muted-foreground">
                  Try clearing your search keyword or adjusting price and rating filters.
                </p>
                <Button variant="secondary" onClick={handleReset} className="mt-5 h-9 px-4">
                  Clear Filters
                </Button>
              </div>
            ) : (
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {products.map((product) => (
                  <article
                    key={product._id}
                    className="flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-xs transition hover:border-primary/40 hover:shadow-md"
                  >
                    <div className="aspect-[16/10] w-full overflow-hidden bg-muted">
                      <img
                        src={product.thumbnail}
                        alt={product.title}
                        className="h-full w-full object-cover transition duration-300 hover:scale-105"
                      />
                    </div>

                    <div className="flex flex-1 flex-col justify-between gap-4 p-5">
                      <div className="space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <Badge variant="secondary" className="text-[11px]">
                            {product.category}
                          </Badge>
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-foreground">
                            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                            {Number(product.rating || 0).toFixed(1)}
                          </span>
                        </div>
                        <h2 className="line-clamp-1 text-base font-bold text-foreground">
                          {product.title}
                        </h2>
                        <p className="text-xs text-muted-foreground">
                          by {product.sellerName} · {product.fileType}
                        </p>
                      </div>

                      <div className="flex items-center justify-between border-t border-border pt-3.5">
                        <div className="flex items-baseline gap-2">
                          {product.discountPrice ? (
                            <>
                              <span className="text-lg font-extrabold text-foreground">
                                ${product.discountPrice}
                              </span>
                              <span className="text-xs text-muted-foreground line-through">
                                ${product.price}
                              </span>
                            </>
                          ) : (
                            <span className="text-lg font-extrabold text-foreground">
                              ${product.price}
                            </span>
                          )}
                        </div>

                        <Link href={`/products/${product._id}`}>
                          <Button variant="secondary" className="h-9 px-3 text-xs">
                            View Details
                            <ArrowUpRight className="h-3.5 w-3.5" />
                          </Button>
                        </Link>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}

            {pagination.totalPages > 1 && (
              <div className="flex items-center justify-center gap-2 pt-2">
                <Button
                  variant="secondary"
                  disabled={pagination.page <= 1}
                  onClick={() =>
                    updateQuery({ page: String(Math.max(1, pagination.page - 1)) })
                  }
                  className="h-9 px-3"
                >
                  <ChevronLeft className="h-4 w-4" />
                  Prev
                </Button>
                <span className="px-3 font-mono text-xs text-muted-foreground">
                  {pagination.page} / {pagination.totalPages}
                </span>
                <Button
                  variant="secondary"
                  disabled={pagination.page >= pagination.totalPages}
                  onClick={() =>
                    updateQuery({
                      page: String(Math.min(pagination.totalPages, pagination.page + 1)),
                    })
                  }
                  className="h-9 px-3"
                >
                  Next
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            )}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

export default function CatalogPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-background text-sm text-muted-foreground">
          Loading catalog...
        </div>
      }
    >
      <CatalogContent />
    </Suspense>
  );
}
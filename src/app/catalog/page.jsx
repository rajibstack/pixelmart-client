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
  Heart,
  Sparkles,
  X,
} from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { authClient } from "@/lib/auth-client";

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

function normalizeProductStatus(product) {
  return String(product?.status || product?.moderationStatus || "")
    .trim()
    .toLowerCase();
}

function getWishlistProductId(item) {
  return String(
    item?.productId?._id ||
      item?.product?._id ||
      item?.productId ||
      item?._id ||
      item?.id ||
      ""
  );
}

function ProductCard({
  product,
  wishlistIds,
  busyWishlistId,
  onToggleWishlist,
  aiReason = "",
}) {
  const id = String(product._id || product.id || product.slug);
  const saved = wishlistIds.has(id);

  return (
    <article className="flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-xs transition hover:border-primary/40 hover:shadow-md">
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-muted">
        <img
          src={product.thumbnail}
          alt={product.title}
          className="h-full w-full object-cover transition duration-300 hover:scale-105"
        />
        <button
          type="button"
          disabled={busyWishlistId === id}
          onClick={() => onToggleWishlist(id)}
          aria-label={saved ? "Remove from wishlist" : "Add to wishlist"}
          className="absolute top-3 right-3 inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-border bg-card/90 text-foreground shadow-xs backdrop-blur-xs transition hover:scale-105"
        >
          <Heart
            className={`h-4 w-4 ${saved ? "fill-rose-500 text-rose-500" : ""}`}
          />
        </button>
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
            by {product.sellerName || "Creator"} · {product.fileType || "ZIP"}
          </p>

          {aiReason ? (
            <p className="rounded-xl border border-primary/20 bg-primary/5 px-3 py-2 text-xs leading-relaxed text-foreground">
              <span className="font-semibold text-primary">Why AI picked this: </span>
              {aiReason}
            </p>
          ) : null}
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

          <Link href={`/products/${product.slug || id}`}>
            <Button variant="secondary" className="h-9 px-3 text-xs">
              View Details
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Button>
          </Link>
        </div>
      </div>
    </article>
  );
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
  const [wishlistIds, setWishlistIds] = useState(() => new Set());
  const [wishlistCount, setWishlistCount] = useState(0);
  const [busyWishlistId, setBusyWishlistId] = useState("");
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    pageSize: 6,
    totalPages: 1,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [aiOpen, setAiOpen] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState("");
  const [aiResult, setAiResult] = useState(null);

  useEffect(() => {
    setSearchInput(currentQuery.q);
  }, [currentQuery.q]);

  useEffect(() => {
    let active = true;

    async function loadWishlistState() {
      try {
        const session = await authClient.getSession();
        const user = session?.data?.user || null;
        if (!active) return;
        setIsLoggedIn(Boolean(user));
        if (!user) return;

        const res = await fetch(`${API_BASE}/api/wishlist`, {
          credentials: "include",
          cache: "no-store",
        });
        if (!res.ok || !active) return;
        const data = await res.json();
        const list = Array.isArray(data?.data)
          ? data.data
          : Array.isArray(data?.items)
            ? data.items
            : Array.isArray(data?.wishlist)
              ? data.wishlist
              : [];
        const ids = new Set(list.map(getWishlistProductId).filter(Boolean));
        setWishlistIds(ids);
        setWishlistCount(list.length);
      } catch {}
    }

    loadWishlistState();
    return () => {
      active = false;
    };
  }, []);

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
      setError("");
      try {
        const sp = new URLSearchParams();
        sp.set("status", "Approved");
        if (currentQuery.q) sp.set("q", currentQuery.q);
        if (currentQuery.category !== "All") sp.set("category", currentQuery.category);
        if (currentQuery.minPrice) sp.set("minPrice", currentQuery.minPrice);
        if (currentQuery.maxPrice) sp.set("maxPrice", currentQuery.maxPrice);
        if (currentQuery.rating) sp.set("rating", currentQuery.rating);
        if (currentQuery.fileType !== "All") sp.set("fileType", currentQuery.fileType);
        if (currentQuery.sort) sp.set("sort", currentQuery.sort);
        sp.set("page", currentQuery.page);
        sp.set("limit", "6");

        const res = await fetch(`${API_BASE}/api/products?${sp.toString()}`, {
          cache: "no-store",
        });
        if (!res.ok) {
          throw new Error("Failed to load approved products from backend.");
        }
        const data = await res.json();
        if (!active) return;

        const rawList = Array.isArray(data?.products) ? data.products : [];
        const approvedOnly = rawList.filter(
          (item) => normalizeProductStatus(item) === "approved"
        );

        setProducts(approvedOnly);
        setPagination({
          total: typeof data?.total === "number" ? data.total : approvedOnly.length,
          page: data?.page ?? Number(currentQuery.page),
          pageSize: data?.pageSize ?? data?.pagination?.pageSize ?? 6,
          totalPages: data?.totalPages ?? 1,
        });
      } catch (err) {
        if (!active) return;
        setProducts([]);
        setPagination({ total: 0, page: 1, pageSize: 6, totalPages: 1 });
        setError(err?.message || "Could not load catalog products.");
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

  async function handleAskAI(promptText) {
    const prompt = String(promptText ?? searchInput ?? currentQuery.q ?? "").trim();
    if (!prompt) {
      setAiOpen(true);
      setAiError("Please enter a project or UI kit prompt for AI recommendations.");
      return;
    }

    setAiOpen(true);
    setAiLoading(true);
    setAiError("");

    try {
      const res = await fetch(`${API_BASE}/api/ai/recommendations`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: prompt }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data?.message || "Failed to fetch AI recommendations.");
      }

      setAiResult({
        query: prompt,
        source: data?.source || "gemini",
        summary: data?.summary || "",
        recommendations: Array.isArray(data?.recommendations) ? data.recommendations : [],
        items: Array.isArray(data?.items) ? data.items : [],
      });
    } catch (err) {
      setAiError(err?.message || "Could not load AI recommendations.");
    } finally {
      setAiLoading(false);
    }
  }

  async function handleToggleWishlist(productId) {
    const key = String(productId || "");
    if (!key) return;

    if (!isLoggedIn) {
      router.push(`/login?next=${encodeURIComponent("/catalog")}`);
      return;
    }

    setBusyWishlistId(key);
    try {
      const res = await fetch(`${API_BASE}/api/wishlist/toggle`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ productId: key }),
      });
      if (!res.ok) return;
      const data = await res.json().catch(() => ({}));
      const nextWishlisted =
        typeof data?.wishlisted === "boolean" ? data.wishlisted : !wishlistIds.has(key);

      const nextSet = new Set(wishlistIds);
      if (nextWishlisted) {
        nextSet.add(key);
      } else {
        nextSet.delete(key);
      }
      setWishlistIds(nextSet);
      setWishlistCount(nextSet.size);
      window.dispatchEvent(
        new CustomEvent("pixelmart:wishlist-updated", {
          detail: { count: nextSet.size },
        })
      );
    } finally {
      setBusyWishlistId("");
    }
  }

  function handleSearchSubmit(e) {
    e.preventDefault();
    updateQuery({ q: searchInput, page: "1" });
  }

  function handleReset() {
    setSearchInput("");
    setAiOpen(false);
    setAiError("");
    setAiResult(null);
    router.push("/catalog");
  }

  const reasonById = new Map(
    (aiResult?.recommendations || []).map((rec) => [
      String(rec?.productId || ""),
      rec?.reason || "",
    ])
  );

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <Navbar
        wishlistCount={wishlistCount}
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
            className="flex w-full max-w-xl flex-wrap items-center gap-2 sm:flex-nowrap"
          >
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search templates, UI kits, or ask AI..."
                className="h-10 bg-card pl-9"
              />
            </div>
            <Button type="submit" className="h-10 px-4">
              Search
            </Button>
            <Button
              type="button"
              variant="secondary"
              onClick={() => handleAskAI(searchInput)}
              disabled={aiLoading}
              className="h-10 gap-1.5 border border-primary/30 px-3.5"
            >
              <Sparkles className="h-4 w-4 text-primary" />
              {aiLoading ? "Thinking..." : "Ask AI"}
            </Button>
          </form>
        </section>

        {aiOpen && (
          <section className="space-y-4 rounded-3xl border border-primary/30 bg-card p-6 shadow-xs">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-primary" />
                  <h2 className="text-lg font-bold text-foreground">
                    AI Recommendations
                  </h2>
                  {aiResult?.source ? (
                    <Badge variant="secondary" className="font-mono text-[11px]">
                      source: {aiResult.source}
                    </Badge>
                  ) : null}
                </div>
                {aiResult?.query ? (
                  <p className="text-xs text-muted-foreground">
                    Prompt: &ldquo;{aiResult.query}&rdquo;
                  </p>
                ) : null}
              </div>

              <button
                type="button"
                onClick={() => setAiOpen(false)}
                aria-label="Close AI recommendations"
                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-border text-muted-foreground hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {aiLoading ? (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {Array.from({ length: 3 }).map((_, idx) => (
                  <div
                    key={idx}
                    className="h-64 animate-pulse rounded-2xl border border-border bg-muted/60"
                  />
                ))}
              </div>
            ) : aiError ? (
              <p className="rounded-2xl border border-rose-500/30 bg-rose-500/5 p-4 text-sm text-rose-600">
                {aiError}
              </p>
            ) : (
              <>
                {aiResult?.summary ? (
                  <p className="rounded-2xl bg-muted/50 px-4 py-3 text-sm text-foreground">
                    {aiResult.summary}
                  </p>
                ) : null}

                {Array.isArray(aiResult?.items) && aiResult.items.length > 0 ? (
                  <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    {aiResult.items.map((product) => {
                      const id = String(product._id || product.id || product.slug);
                      const reason = product.reason || reasonById.get(id) || "";
                      return (
                        <ProductCard
                          key={id}
                          product={product}
                          wishlistIds={wishlistIds}
                          busyWishlistId={busyWishlistId}
                          onToggleWishlist={handleToggleWishlist}
                          aiReason={reason}
                        />
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">
                    No AI product matches found for this prompt.
                  </p>
                )}
              </>
            )}
          </section>
        )}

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
                <span className="font-semibold text-foreground">{pagination.totalPages}</span>{" "}
                · <span className="font-mono">{pagination.pageSize}</span> per page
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
            ) : error ? (
              <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-border bg-card px-6 py-16 text-center">
                <PackageOpen className="mb-3 h-10 w-10 text-muted-foreground" />
                <h2 className="text-lg font-bold text-foreground">Catalog unavailable</h2>
                <p className="mt-1 max-w-sm text-sm text-muted-foreground">{error}</p>
                <Button variant="secondary" onClick={handleReset} className="mt-5 h-9 px-4">
                  Retry
                </Button>
              </div>
            ) : products.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-border bg-card px-6 py-16 text-center">
                <PackageOpen className="mb-3 h-10 w-10 text-muted-foreground" />
                <h2 className="text-lg font-bold text-foreground">No matching assets</h2>
                <p className="mt-1 max-w-sm text-sm text-muted-foreground">
                  Try clearing your search keyword, adjusting filters, or asking AI for the
                  closest match.
                </p>
                <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
                  {currentQuery.q ? (
                    <Button
                      onClick={() => handleAskAI(currentQuery.q)}
                      disabled={aiLoading}
                      className="h-9 gap-1.5 px-4"
                    >
                      <Sparkles className="h-4 w-4" />
                      Ask AI for &ldquo;{currentQuery.q}&rdquo;
                    </Button>
                  ) : null}
                  <Button variant="secondary" onClick={handleReset} className="h-9 px-4">
                    Clear Filters
                  </Button>
                </div>
              </div>
            ) : (
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {products.map((product) => {
                  const id = String(product._id || product.id || product.slug);
                  return (
                    <ProductCard
                      key={id}
                      product={product}
                      wishlistIds={wishlistIds}
                      busyWishlistId={busyWishlistId}
                      onToggleWishlist={handleToggleWishlist}
                    />
                  );
                })}
              </div>
            )}

            {pagination.totalPages > 1 && (
              <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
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

                {Array.from({ length: pagination.totalPages }, (_, i) => i + 1).map(
                  (pageNum) => {
                    const isActive = pageNum === pagination.page;
                    return (
                      <Button
                        key={pageNum}
                        type="button"
                        variant={isActive ? "default" : "secondary"}
                        onClick={() => updateQuery({ page: String(pageNum) })}
                        aria-current={isActive ? "page" : undefined}
                        className="h-9 min-w-9 px-3 font-mono text-xs"
                      >
                        {pageNum}
                      </Button>
                    );
                  }
                )}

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
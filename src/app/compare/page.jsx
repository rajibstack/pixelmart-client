"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  GitCompareArrows,
  ShoppingBag,
  Star,
  Trash2,
  X,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import {
  clearCompareIds,
  getCompareIds,
  toggleCompareId,
} from "@/lib/compare";

const API_BASE = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
).replace(/\/+$/, "");

function extractProducts(payload) {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.products)) return payload.products;
  return [];
}

function getEffectivePrice(product) {
  const price = Number(product?.price || 0);
  const discountPrice = Number(product?.discountPrice || 0);
  if (discountPrice > 0 && discountPrice < price) return discountPrice;
  return price;
}

export default function ComparePage() {
  const [compareIds, setCompareIds] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");
  const [busyCartId, setBusyCartId] = useState("");

  const showToast = useCallback((msg) => {
    setToast(msg);
    window.clearTimeout(window.__pmCompareToast);
    window.__pmCompareToast = window.setTimeout(() => setToast(""), 2400);
  }, []);

  const loadComparisonProducts = useCallback(async (ids) => {
    const cleanIds = Array.isArray(ids) ? ids.map(String).slice(0, 3) : [];
    setCompareIds(cleanIds);

    if (cleanIds.length === 0) {
      setProducts([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");
    try {
      const res = await fetch(`${API_BASE}/api/products?status=approved&limit=100`, {
        cache: "no-store",
      });
      if (!res.ok) throw new Error("Failed to load products for comparison.");
      const json = await res.json().catch(() => ({}));
      const all = extractProducts(json);

      const byId = new Map();
      for (const p of all) {
        const pid = String(p?._id || p?.id || "");
        if (pid) byId.set(pid, p);
      }

      const ordered = cleanIds.map((id) => byId.get(id)).filter(Boolean);
      setProducts(ordered);
    } catch (err) {
      setError(err?.message || "Could not load comparison items.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadComparisonProducts(getCompareIds());

    function handleCompareUpdated(event) {
      const nextIds = Array.isArray(event?.detail?.ids)
        ? event.detail.ids
        : getCompareIds();
      loadComparisonProducts(nextIds);
    }

    window.addEventListener("pixelmart:compare-updated", handleCompareUpdated);
    return () => {
      window.removeEventListener(
        "pixelmart:compare-updated",
        handleCompareUpdated
      );
    };
  }, [loadComparisonProducts]);

  function handleRemove(productId) {
    const result = toggleCompareId(productId);
    loadComparisonProducts(result.ids);
    showToast("Removed from comparison");
  }

  function handleClearAll() {
    clearCompareIds();
    setCompareIds([]);
    setProducts([]);
    showToast("Comparison cleared");
  }

  async function handleAddToCart(product) {
    const id = String(product?._id || product?.id || "");
    if (!id) return;
    setBusyCartId(id);
    try {
      const res = await fetch(`${API_BASE}/api/cart`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ productId: id, quantity: 1 }),
      });
      if (res.status === 401) {
        showToast("Please sign in to add items to cart");
        return;
      }
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        showToast(data?.message || "Could not add to cart");
        return;
      }
      window.dispatchEvent(new CustomEvent("pixelmart:cart-updated"));
      showToast(`Added "${product?.title || "Asset"}" to cart`);
    } catch {
      showToast("Could not add to cart");
    } finally {
      setBusyCartId("");
    }
  }

  const lowestPrice =
    products.length > 1
      ? Math.min(...products.map((p) => getEffectivePrice(p)))
      : null;

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <Navbar />

      <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-8 px-4 py-10 sm:px-6 lg:px-8">
        <section className="flex flex-wrap items-end justify-between gap-4 rounded-3xl border border-border bg-muted/40 p-6 sm:p-8">
          <div className="space-y-1.5">
            <Badge label={`Up to 3 Products (${compareIds.length}/3)`} />
            <h1 className="flex items-center gap-2.5 text-3xl font-extrabold tracking-tight sm:text-4xl">
              <GitCompareArrows className="h-7 w-7 text-primary" />
              Product Comparison
            </h1>
            <p className="text-sm text-muted-foreground">
              Compare pricing, categories, file formats, ratings, and sales side by side.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {products.length > 0 && (
              <Button
                variant="secondary"
                onClick={handleClearAll}
                className="h-10 gap-1.5 px-4 text-xs"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Clear All
              </Button>
            )}
            <Link href="/catalog">
              <Button className="h-10 gap-1.5 px-4 text-xs">
                Browse Catalog
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
          </div>
        </section>

        {toast && (
          <div className="flex items-center gap-2 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-700">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{toast}</span>
          </div>
        )}

        {error && (
          <div className="flex items-center gap-2 rounded-2xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {loading ? (
          <div className="h-80 animate-pulse rounded-2xl border border-border bg-muted/60" />
        ) : products.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border bg-card p-12 text-center">
            <GitCompareArrows className="mx-auto h-10 w-10 text-muted-foreground/60" />
            <h2 className="mt-3 text-lg font-bold">No products to compare</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Click the compare icon on up to 3 approved products from Home or Catalog.
            </p>
            <div className="mt-5">
              <Link href="/catalog">
                <Button className="px-5">Go to Catalog</Button>
              </Link>
            </div>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-border bg-card shadow-xs">
            <table className="w-full min-w-[680px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/40">
                  <th className="w-44 p-4 font-mono text-xs uppercase text-muted-foreground">
                    Attribute
                  </th>
                  {products.map((product) => {
                    const id = String(product?._id || product?.id);
                    const title = product?.title || product?.name || "Digital Asset";
                    const thumb = product?.thumbnail || product?.image || "";
                    return (
                      <th key={id} className="p-4 align-top">
                        <div className="space-y-3">
                          <div className="relative aspect-[16/10] overflow-hidden rounded-xl bg-muted">
                            {thumb ? (
                              <img
                                src={thumb}
                                alt={title}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <div className="flex h-full items-center justify-center text-xs text-muted-foreground">
                                No Preview
                              </div>
                            )}
                            <button
                              type="button"
                              onClick={() => handleRemove(id)}
                              aria-label={`Remove ${title} from comparison`}
                              className="absolute top-2 right-2 cursor-pointer rounded-full border border-border bg-background/95 p-1.5 text-muted-foreground shadow-xs hover:text-rose-600"
                            >
                              <X className="h-3.5 w-3.5" />
                            </button>
                          </div>
                          <Link
                            href={`/products/${id}`}
                            className="line-clamp-2 text-base font-bold text-foreground hover:text-primary"
                          >
                            {title}
                          </Link>
                        </div>
                      </th>
                    );
                  })}
                </tr>
              </thead>

              <tbody className="divide-y divide-border">
                <tr>
                  <td className="p-4 font-medium text-muted-foreground">Price</td>
                  {products.map((product) => {
                    const id = String(product?._id || product?.id);
                    const price = Number(product?.price || 0);
                    const discountPrice = Number(product?.discountPrice || 0);
                    const effective = getEffectivePrice(product);
                    const isLowest =
                      lowestPrice !== null && effective === lowestPrice;

                    return (
                      <td key={id} className="p-4">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-base font-extrabold text-foreground">
                            ${effective.toFixed(2)}
                          </span>
                          {discountPrice > 0 && discountPrice < price && (
                            <span className="text-xs text-muted-foreground line-through">
                              ${price.toFixed(2)}
                            </span>
                          )}
                          {isLowest && (
                            <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 font-mono text-[10px] font-semibold text-emerald-700">
                              Best Value
                            </span>
                          )}
                        </div>
                      </td>
                    );
                  })}
                </tr>

                <tr>
                  <td className="p-4 font-medium text-muted-foreground">Category</td>
                  {products.map((product) => (
                    <td
                      key={String(product?._id || product?.id)}
                      className="p-4 font-medium"
                    >
                      {product?.category || "Digital Asset"}
                    </td>
                  ))}
                </tr>

                <tr>
                  <td className="p-4 font-medium text-muted-foreground">File Type</td>
                  {products.map((product) => (
                    <td
                      key={String(product?._id || product?.id)}
                      className="p-4 font-mono text-xs uppercase"
                    >
                      {product?.fileType || "ZIP"}
                    </td>
                  ))}
                </tr>

                <tr>
                  <td className="p-4 font-medium text-muted-foreground">File Size</td>
                  {products.map((product) => {
                    const mb = Number(product?.fileSizeMb || 0);
                    return (
                      <td
                        key={String(product?._id || product?.id)}
                        className="p-4 font-mono text-xs"
                      >
                        {mb > 0 ? `${mb} MB` : "Instant Download"}
                      </td>
                    );
                  })}
                </tr>

                <tr>
                  <td className="p-4 font-medium text-muted-foreground">Rating</td>
                  {products.map((product) => {
                    const rating = Number(
                      product?.averageRating ?? product?.rating ?? 0
                    );
                    const count = Number(
                      product?.reviewCount ?? product?.reviewsCount ?? 0
                    );
                    return (
                      <td key={String(product?._id || product?.id)} className="p-4">
                        <span className="inline-flex items-center gap-1 font-semibold">
                          <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                          {rating > 0 ? rating.toFixed(1) : "New"}
                          {count > 0 && (
                            <span className="text-xs font-normal text-muted-foreground">
                              ({count})
                            </span>
                          )}
                        </span>
                      </td>
                    );
                  })}
                </tr>

                <tr>
                  <td className="p-4 font-medium text-muted-foreground">Creator</td>
                  {products.map((product) => (
                    <td key={String(product?._id || product?.id)} className="p-4">
                      {product?.sellerName ||
                        product?.seller?.name ||
                        "Verified Creator"}
                    </td>
                  ))}
                </tr>

                <tr>
                  <td className="p-4 font-medium text-muted-foreground">Total Sales</td>
                  {products.map((product) => (
                    <td
                      key={String(product?._id || product?.id)}
                      className="p-4 font-mono text-xs"
                    >
                      {Number(product?.totalSales || 0)}
                    </td>
                  ))}
                </tr>

                <tr>
                  <td className="p-4 font-medium text-muted-foreground">Actions</td>
                  {products.map((product) => {
                    const id = String(product?._id || product?.id);
                    return (
                      <td key={id} className="p-4">
                        <div className="flex flex-wrap gap-2">
                          <Button
                            onClick={() => handleAddToCart(product)}
                            disabled={busyCartId === id}
                            className="h-9 gap-1.5 px-3 text-xs"
                          >
                            <ShoppingBag className="h-3.5 w-3.5" />
                            Add to Cart
                          </Button>
                          <Link href={`/products/${id}`}>
                            <Button variant="secondary" className="h-9 px-3 text-xs">
                              Details
                            </Button>
                          </Link>
                        </div>
                      </td>
                    );
                  })}
                </tr>
              </tbody>
            </table>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
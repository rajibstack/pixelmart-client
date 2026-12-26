"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Heart, ShoppingCart, Trash2, AlertCircle, CheckCircle2 } from "lucide-react";
import { DashboardPageShell } from "@/components/layout/DashboardPageShell";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";

const API_BASE = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000").replace(
  /\/+$/,
  ""
);

function extractWishlist(payload) {
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.items)) return payload.items;
  if (Array.isArray(payload?.wishlist)) return payload.wishlist;
  if (Array.isArray(payload?.data?.items)) return payload.data.items;
  return [];
}

function getProductId(item) {
  const product = item?.product || item;
  return String(product?._id || product?.id || item?.productId || "");
}

function isApprovedProduct(item) {
  const product = item?.product || item;
  const status = String(product?.status || "Approved").toLowerCase();
  return status === "approved";
}

export default function BuyerWishlistPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  function emitWishlistCount(nextCount) {
    window.dispatchEvent(
      new CustomEvent("pixelmart:wishlist-updated", { detail: { count: nextCount } })
    );
  }

  function emitCartCount() {
    window.dispatchEvent(new CustomEvent("pixelmart:cart-updated"));
  }

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const res = await fetch(`${API_BASE}/api/wishlist`, {
          credentials: "include",
          cache: "no-store",
        });
        if (res.status === 401) {
          throw new Error("Please sign in to view your wishlist.");
        }
        if (!res.ok) throw new Error("Failed to load wishlist.");
        const data = await res.json().catch(() => ({}));
        if (active) {
          const list = extractWishlist(data).filter(isApprovedProduct);
          setItems(list);
          emitWishlistCount(list.length);
        }
      } catch (err) {
        if (active) setError(err?.message || "Could not fetch wishlist.");
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  async function handleRemove(productId) {
    const key = String(productId);
    setBusyId(key);
    setError("");
    setNotice("");
    try {
      const res = await fetch(`${API_BASE}/api/wishlist/toggle`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ productId: key }),
      });
      if (!res.ok) throw new Error("Could not remove item.");
      setItems((prev) => {
        const next = prev.filter((it) => getProductId(it) !== key);
        emitWishlistCount(next.length);
        return next;
      });
      setNotice("Removed from wishlist.");
    } catch (err) {
      setError(err?.message || "Remove failed.");
    } finally {
      setBusyId("");
    }
  }

  async function handleMoveToCart(item) {
    const product = item?.product || item;
    const productId = getProductId(item);
    setBusyId(productId);
    setError("");
    setNotice("");
    try {
      const res = await fetch(`${API_BASE}/api/cart`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ productId, quantity: 1 }),
      });
      if (!res.ok) throw new Error("Could not add to cart.");
      emitCartCount();
      setNotice(`Added "${product?.title || "Digital Asset"}" to cart.`);
    } catch (err) {
      setError(err?.message || "Add to cart failed.");
    } finally {
      setBusyId("");
    }
  }

  return (
    <DashboardPageShell
      allowedRoles={["buyer", "seller", "admin"]}
      loginNextPath="/dashboard/buyer/wishlist"
      loadingText="Loading wishlist..."
    >
      <div className="min-w-0 space-y-7">
        <section className="rounded-3xl border border-border bg-card p-6 shadow-xs sm:p-7">
          <Badge variant="secondary" className="font-mono text-[11px] uppercase">
            Saved Items
          </Badge>
          <h1 className="mt-2.5 text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
            My Wishlist
          </h1>
        </section>

        {notice && (
          <div className="flex items-center gap-2.5 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3.5 text-sm text-emerald-700">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{notice}</span>
          </div>
        )}

        {error && (
          <div className="flex items-center gap-2.5 rounded-2xl border border-destructive/30 bg-destructive/10 px-4 py-3.5 text-sm text-destructive">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {loading ? (
          <p className="py-10 text-center text-sm text-muted-foreground">
            Loading saved assets...
          </p>
        ) : items.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-border bg-card px-6 py-14 text-center">
            <Heart className="mb-3 h-10 w-10 text-muted-foreground" />
            <p className="text-sm text-muted-foreground">Your wishlist is empty.</p>
            <Link href="/catalog" className="mt-4">
              <Button className="h-10 px-5">Browse Catalog</Button>
            </Link>
          </div>
        ) : (
          <section className="grid min-w-0 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((item) => {
              const product = item?.product || item;
              const id = getProductId(item);
              const price = Number(product?.price || 0);
              const discountPrice = Number(product?.discountPrice || 0);
              const effectivePrice =
                discountPrice > 0 && discountPrice < price ? discountPrice : price;
              const slug = product?.slug || id;

              return (
                <article
                  key={id}
                  className="flex min-w-0 flex-col justify-between rounded-2xl border border-border bg-card p-5 shadow-xs"
                >
                  <div className="space-y-3">
                    {product?.thumbnail && (
                      <Link href={`/products/${slug}`} className="block">
                        <img
                          src={product.thumbnail}
                          alt={product?.title || "Asset"}
                          className="h-40 w-full rounded-xl object-cover"
                        />
                      </Link>
                    )}
                    <div className="space-y-1">
                      <Link href={`/products/${slug}`} className="block">
                        <h2 className="truncate font-bold text-foreground hover:text-primary">
                          {product?.title || "Digital Asset"}
                        </h2>
                      </Link>
                      <div className="flex items-baseline gap-2">
                        <span className="text-sm font-semibold text-primary">
                          ${effectivePrice.toFixed(2)}
                        </span>
                        {discountPrice > 0 && discountPrice < price && (
                          <span className="text-xs text-muted-foreground line-through">
                            ${price.toFixed(2)}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="mt-5 flex gap-2">
                    <Button
                      onClick={() => handleMoveToCart(item)}
                      disabled={busyId === id}
                      className="h-9 flex-1 text-xs"
                    >
                      <ShoppingCart className="h-3.5 w-3.5" />
                      Add to Cart
                    </Button>
                    <Button
                      variant="destructive"
                      onClick={() => handleRemove(id)}
                      disabled={busyId === id}
                      className="h-9 px-3 text-xs"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </article>
              );
            })}
          </section>
        )}
      </div>
    </DashboardPageShell>
  );
}
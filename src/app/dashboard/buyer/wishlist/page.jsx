"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Heart, Trash2, ArrowUpRight, AlertCircle } from "lucide-react";
import { DashboardPageShell } from "@/components/layout/DashboardPageShell";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

function normalizeWishlistItems(payload) {
  const raw =
    payload?.data ?? payload?.items ?? payload?.wishlist ?? payload?.data?.items ?? [];
  if (!Array.isArray(raw)) return [];

  return raw.map((item) => {
    const prod = item?.product && typeof item.product === "object" ? item.product : null;
    const productId = String(
      prod?._id ||
        item?.productId?._id ||
        item?.productId ||
        item?._id ||
        item?.id ||
        ""
    );

    return {
      _id: item?._id || productId,
      productId,
      slug: prod?.slug || item?.slug || productId,
      title: prod?.title || item?.title || "Digital Asset",
      thumbnail: prod?.thumbnail || item?.thumbnail || "",
      price: prod?.price ?? item?.price ?? 0,
      discountPrice: prod?.discountPrice ?? item?.discountPrice,
    };
  });
}

export default function BuyerWishlistPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadWishlist() {
      try {
        const res = await fetch(`${API_BASE}/api/wishlist`, {
          credentials: "include",
          cache: "no-store",
        });
        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          throw new Error(err?.message || "Failed to load wishlist.");
        }
        const data = await res.json();
        const list = normalizeWishlistItems(data);
        if (active) {
          setItems(list);
          window.dispatchEvent(
            new CustomEvent("pixelmart:wishlist-updated", {
              detail: { count: list.length },
            })
          );
        }
      } catch (err) {
        if (active) setError(err?.message || "Could not fetch wishlist.");
      } finally {
        if (active) setLoading(false);
      }
    }

    loadWishlist();
    return () => {
      active = false;
    };
  }, []);

  async function handleRemove(productId) {
    const key = String(productId || "");
    if (!key) return;

    setBusyId(key);
    setError("");
    try {
      const res = await fetch(`${API_BASE}/api/wishlist/toggle`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ productId: key }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data?.message || "Could not remove item.");
      }

      setItems((prev) => {
        const next = prev.filter((item) => String(item.productId) !== key);
        window.dispatchEvent(
          new CustomEvent("pixelmart:wishlist-updated", {
            detail: { count: next.length },
          })
        );
        return next;
      });
    } catch (err) {
      setError(err?.message || "Failed to remove from wishlist.");
    } finally {
      setBusyId("");
    }
  }

  return (
    <DashboardPageShell
      allowedRoles={["buyer"]}
      loginNextPath="/dashboard/buyer/wishlist"
      backHref="/dashboard/buyer"
      backLabel="Back to Overview"
    >
      <section className="rounded-3xl border border-border bg-card p-6 shadow-xs">
        <Badge variant="secondary" className="font-mono text-[11px] uppercase">
          Saved Items
        </Badge>
        <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
          Wishlist
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Assets you bookmarked for later purchase.
        </p>
      </section>

      {error && (
        <div className="flex items-center gap-2.5 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <section className="rounded-2xl border border-border bg-card p-6 shadow-xs">
        {loading ? (
          <p className="py-10 text-center text-sm text-muted-foreground">
            Loading wishlist...
          </p>
        ) : items.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-muted/30 px-6 py-14 text-center">
            <Heart className="mb-3 h-10 w-10 text-muted-foreground" />
            <h2 className="text-lg font-bold text-foreground">Your wishlist is empty</h2>
            <Link href="/catalog" className="mt-4">
              <Button className="h-10 px-5">Browse Catalog</Button>
            </Link>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((item, idx) => {
              const id = String(item.productId || item._id || idx);
              const price = Number(item.discountPrice ?? item.price ?? 0);
              return (
                <div
                  key={id}
                  className="flex flex-col justify-between rounded-2xl border border-border bg-background p-4"
                >
                  <div>
                    {item.thumbnail && (
                      <img
                        src={item.thumbnail}
                        alt={item.title || "Asset"}
                        className="mb-3 h-36 w-full rounded-xl object-cover"
                      />
                    )}
                    <p className="font-semibold text-foreground">
                      {item.title || "Digital Asset"}
                    </p>
                    <p className="mt-1 text-sm font-bold text-primary">
                      ${price.toFixed(2)}
                    </p>
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-2">
                    <Link href={`/products/${item.slug || id}`} className="flex-1">
                      <Button variant="secondary" className="h-9 w-full text-xs">
                        View
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </Button>
                    </Link>
                    <Button
                      variant="secondary"
                      disabled={busyId === id}
                      onClick={() => handleRemove(item.productId)}
                      className="h-9 px-3 text-xs text-destructive"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </DashboardPageShell>
  );
}
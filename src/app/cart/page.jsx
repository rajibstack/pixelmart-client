"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ShoppingCart, Trash2, ArrowRight, AlertCircle } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { DashboardFooter } from "@/components/layout/DashboardFooter";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

function normalizeCartItems(payload) {
  const raw = payload?.data?.items ?? payload?.items ?? payload?.cart ?? [];
  return Array.isArray(raw) ? raw : [];
}

export default function CartPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState("");
  const [error, setError] = useState("");

  function emitCartCount(list) {
    const qty = list.reduce((sum, it) => sum + Number(it?.quantity ?? 1), 0);
    window.dispatchEvent(
      new CustomEvent("pixelmart:cart-updated", { detail: { count: qty } })
    );
  }

  useEffect(() => {
    let active = true;
    async function loadCart() {
      try {
        const res = await fetch(`${API_BASE}/api/cart`, {
          credentials: "include",
          cache: "no-store",
        });
        if (!res.ok) throw new Error("Failed to load cart.");
        const data = await res.json().catch(() => ({}));
        if (active) {
          const list = normalizeCartItems(data);
          setItems(list);
          emitCartCount(list);
        }
      } catch (err) {
        if (active) setError(err?.message || "Could not fetch cart.");
      } finally {
        if (active) setLoading(false);
      }
    }
    loadCart();
    return () => {
      active = false;
    };
  }, []);

  async function handleRemove(productId) {
    const key = String(productId);
    setBusyId(key);
    setError("");
    try {
      const res = await fetch(`${API_BASE}/api/cart/${encodeURIComponent(key)}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to remove item.");
      setItems((prev) => {
        const next = prev.filter(
          (it) => String(it?.productId || it?.product?._id || it?._id || it?.id) !== key
        );
        emitCartCount(next);
        return next;
      });
    } catch (err) {
      setError(err?.message || "Remove failed.");
    } finally {
      setBusyId("");
    }
  }

  const subtotal = useMemo(() => {
    return items.reduce((sum, it) => {
      const p = it?.product || it;
      const unit = Number(p?.discountPrice ?? p?.price ?? it?.price ?? 0);
      const qty = Number(it?.quantity ?? 1);
      return sum + unit * qty;
    }, 0);
  }, [items]);

  return (
    <div className="flex min-h-screen flex-col bg-muted/30 text-foreground">
      <Navbar />

      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-4 py-8 sm:px-6 lg:px-8">
        <section className="rounded-3xl border border-border bg-card p-6 shadow-xs">
          <Badge variant="secondary" className="font-mono text-[11px] uppercase">
            Checkout Bag
          </Badge>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">
            Shopping Cart
          </h1>
        </section>

        {error && (
          <div className="flex items-center gap-2.5 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {loading ? (
          <p className="py-12 text-center text-sm text-muted-foreground">
            Loading cart...
          </p>
        ) : items.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card px-6 py-16 text-center">
            <ShoppingCart className="mb-3 h-10 w-10 text-muted-foreground" />
            <p className="text-sm text-muted-foreground">Your cart is empty.</p>
            <Link href="/catalog" className="mt-4">
              <Button className="h-10 px-5">Explore Catalog</Button>
            </Link>
          </div>
        ) : (
          <div className="grid gap-6 lg:grid-cols-3">
            <section className="space-y-3 lg:col-span-2">
              {items.map((it) => {
                const p = it?.product || it;
                const id = String(it?.productId || p?._id || p?.id || it?._id);
                const unit = Number(p?.discountPrice ?? p?.price ?? it?.price ?? 0);
                return (
                  <div
                    key={id}
                    className="flex items-center justify-between gap-4 rounded-2xl border border-border bg-card p-4 shadow-xs"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-bold text-foreground">
                        {p?.title || "Digital Asset"}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Qty: {Number(it?.quantity ?? 1)} · ${unit.toFixed(2)} each
                      </p>
                    </div>
                    <Button
                      variant="destructive"
                      disabled={busyId === id}
                      onClick={() => handleRemove(id)}
                      className="h-9 px-3 text-xs"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Remove
                    </Button>
                  </div>
                );
              })}
            </section>

            <aside className="h-fit rounded-2xl border border-border bg-card p-6 shadow-xs">
              <h2 className="text-lg font-bold">Order Summary</h2>
              <div className="mt-4 flex items-center justify-between border-t border-border pt-4 text-base font-extrabold">
                <span>Total</span>
                <span>${subtotal.toFixed(2)}</span>
              </div>
              <Link href="/checkout" className="mt-5 block">
                <Button className="h-11 w-full">
                  Proceed to Checkout
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </aside>
          </div>
        )}
      </main>

      <DashboardFooter role="buyer" />
    </div>
  );
}
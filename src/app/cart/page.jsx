"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Trash2,
  ShoppingBag,
  ArrowRight,
  AlertCircle,
} from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { authClient } from "@/lib/auth-client";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

function extractItems(payload) {
  const raw = payload?.data?.items ?? payload?.items ?? [];
  return Array.isArray(raw) ? raw : [];
}

function notifyCartCount(count) {
  if (typeof window !== "undefined") {
    window.dispatchEvent(
      new CustomEvent("pixelmart:cart-updated", { detail: { count } })
    );
  }
}

export default function CartPage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState("");
  const [error, setError] = useState("");

  async function loadCart() {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`${API_BASE}/api/cart`, {
        credentials: "include",
        cache: "no-store",
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data?.message || "Failed to load cart.");
      }
      const data = await res.json();
      const list = extractItems(data);
      setItems(list);
      notifyCartCount(list.length);
    } catch (err) {
      setError(err?.message || "Could not load cart items.");
      setItems([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;

    async function init() {
      try {
        const session = await authClient.getSession();
        if (!active) return;
        const currentUser = session?.data?.user || null;
        if (!currentUser) {
          router.replace("/login?next=/cart");
          return;
        }
        setUser(currentUser);
        await loadCart();
      } catch {
        if (active) {
          setError("Could not verify session.");
          setLoading(false);
        }
      } finally {
        if (active) setCheckingAuth(false);
      }
    }

    init();
    return () => {
      active = false;
    };
  }, [router]);

  async function handleRemove(productId) {
    setError("");
    setBusyId(productId);
    try {
      const res = await fetch(`${API_BASE}/api/cart/${productId}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data?.message || "Failed to remove item.");
      }
      const data = await res.json();
      const nextItems = extractItems(data);
      setItems(nextItems);
      notifyCartCount(nextItems.length);
    } catch (err) {
      setError(err?.message || "Could not remove item from cart.");
    } finally {
      setBusyId("");
    }
  }

  const subtotal = items.reduce(
    (sum, item) => sum + Number(item?.price || 0),
    0
  );

  if (checkingAuth) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background text-sm text-muted-foreground">
        Loading cart...
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <Navbar user={user} cartCount={items.length} />

      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-8 px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <Link
              href="/catalog"
              className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition hover:text-primary"
            >
              <ArrowLeft className="h-4 w-4" />
              Continue Shopping
            </Link>
            <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-foreground">
              Shopping Cart
            </h1>
          </div>
          <Badge variant="secondary">{items.length} items</Badge>
        </div>

        {error && (
          <div
            role="alert"
            className="flex items-center gap-2.5 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
          >
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {loading ? (
          <div className="space-y-4">
            {Array.from({ length: 2 }).map((_, idx) => (
              <div
                key={idx}
                className="h-28 animate-pulse rounded-2xl border border-border bg-muted/60"
              />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-border bg-card px-6 py-16 text-center">
            <ShoppingBag className="mb-3 h-10 w-10 text-muted-foreground" />
            <h2 className="text-lg font-bold text-foreground">Your cart is empty</h2>
            <p className="mt-1 max-w-sm text-sm text-muted-foreground">
              Browse approved digital assets and add them to your cart to proceed.
            </p>
            <Link href="/catalog" className="mt-5">
              <Button className="h-10 px-5">Explore Catalog</Button>
            </Link>
          </div>
        ) : (
          <div className="grid gap-8 lg:grid-cols-[1.35fr_0.65fr]">
            <section className="space-y-4">
              {items.map((item) => {
                const pid = String(
                  item?.productId?._id || item?.productId || item?._id
                );
                return (
                  <article
                    key={pid}
                    className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-4 shadow-xs sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex items-center gap-4">
                      <div className="h-20 w-28 shrink-0 overflow-hidden rounded-xl bg-muted">
                        <img
                          src={
                            item.thumbnail ||
                            "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=600&q=80"
                          }
                          alt={item.title}
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <div className="space-y-1">
                        <Link
                          href={`/products/${pid}`}
                          className="text-base font-bold text-foreground hover:text-primary"
                        >
                          {item.title}
                        </Link>
                        <p className="text-xs text-muted-foreground">
                          Commercial License · Digital Download
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-4 sm:justify-end">
                      <span className="text-base font-extrabold text-foreground">
                        ${Number(item.price || 0).toFixed(2)}
                      </span>
                      <Button
                        variant="destructive"
                        disabled={busyId === pid}
                        onClick={() => handleRemove(pid)}
                        className="h-9 px-3 text-xs"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        {busyId === pid ? "Removing..." : "Remove"}
                      </Button>
                    </div>
                  </article>
                );
              })}
            </section>

            <aside className="h-fit space-y-5 rounded-3xl border border-border bg-card p-6 shadow-xs">
              <h2 className="text-lg font-bold text-foreground">Order Summary</h2>
              <div className="space-y-2.5 text-sm">
                <div className="flex justify-between text-muted-foreground">
                  <span>Items ({items.length})</span>
                  <span>${subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between border-t border-border pt-3 text-base font-extrabold text-foreground">
                  <span>Total</span>
                  <span>${subtotal.toFixed(2)}</span>
                </div>
              </div>

              <Button
                onClick={() => router.push("/checkout")}
                className="h-11 w-full"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight className="h-4 w-4" />
              </Button>
            </aside>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
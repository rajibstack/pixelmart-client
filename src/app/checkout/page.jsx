"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  ShieldCheck,
  CreditCard,
  AlertCircle,
  CheckCircle2,
  TicketPercent,
  X,
} from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { authClient } from "@/lib/auth-client";

const API_BASE = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
).replace(/\/+$/, "");

function extractItems(payload) {
  const raw = payload?.data?.items ?? payload?.items ?? [];
  return Array.isArray(raw) ? raw : [];
}

function getProductId(item) {
  return String(
    item?.productId?._id ||
      item?.product?._id ||
      item?.productId ||
      item?._id ||
      "",
  );
}

function getItemPrice(item) {
  const prod =
    item?.productId && typeof item.productId === "object"
      ? item.productId
      : item;
  const discount = Number(prod?.discountPrice);
  const price = Number(prod?.price ?? item?.price ?? 0);
  return discount > 0 && discount < price ? discount : price;
}

function CheckoutContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const directProductId = searchParams.get("productId") || "";
  const initialCoupon = (searchParams.get("coupon") || "").trim().toUpperCase();
  const statusParam = searchParams.get("status") || "";
  const sessionId = searchParams.get("session_id") || "";

  const [user, setUser] = useState(null);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [couponInput, setCouponInput] = useState(initialCoupon);
  const [couponLoading, setCouponLoading] = useState(false);
  const [couponError, setCouponError] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState(null);

  useEffect(() => {
    let active = true;

    async function init() {
      try {
        const session = await authClient.getSession();
        if (!active) return;
        const currentUser = session?.data?.user || null;
        if (!currentUser) {
          router.replace("/login?next=/checkout");
          return;
        }
        setUser(currentUser);

        if (statusParam === "cancel" || statusParam === "canceled") {
          setError("Payment was cancelled. You can retry checkout anytime.");
        }

        if (statusParam === "success" && sessionId) {
          const confirmRes = await fetch(
            `${API_BASE}/api/orders/confirm?session_id=${encodeURIComponent(sessionId)}`,
            { credentials: "include", cache: "no-store" },
          ).catch(() => null);

          if (active && confirmRes?.ok) {
            setNotice(
              "Payment confirmed. Your digital assets are now available in your dashboard.",
            );
            window.dispatchEvent(
              new CustomEvent("pixelmart:cart-updated", {
                detail: { count: 0 },
              }),
            );
            setItems([]);
            setLoading(false);
            return;
          }
        }

        const cartRes = await fetch(`${API_BASE}/api/cart`, {
          credentials: "include",
          cache: "no-store",
        });

        let cartItems = [];
        if (cartRes.ok) {
          const cartData = await cartRes.json();
          cartItems = extractItems(cartData);
        }

        if (cartItems.length === 0 && directProductId) {
          const prodRes = await fetch(
            `${API_BASE}/api/products/${encodeURIComponent(directProductId)}`,
            { cache: "no-store" },
          );
          if (prodRes.ok) {
            const prodData = await prodRes.json();
            const prod = prodData?.product || prodData?.data;
            if (prod?._id) {
              cartItems = [
                {
                  productId: prod._id,
                  title: prod.title,
                  slug: prod.slug,
                  price:
                    typeof prod.discountPrice === "number" &&
                    prod.discountPrice > 0
                      ? prod.discountPrice
                      : prod.price,
                  thumbnail: prod.thumbnail || "",
                  sellerId: prod.sellerId,
                },
              ];
            }
          }
        }

        if (active) {
          setItems(cartItems);
          window.dispatchEvent(
            new CustomEvent("pixelmart:cart-updated", {
              detail: { count: cartItems.length },
            }),
          );

          const sub = cartItems.reduce((sum, it) => sum + getItemPrice(it), 0);
          if (initialCoupon && sub > 0) {
            const prevRes = await fetch(`${API_BASE}/api/coupons/preview`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              credentials: "include",
              body: JSON.stringify({ code: initialCoupon, subtotal: sub }),
            }).catch(() => null);
            if (active && prevRes?.ok) {
              const prevJson = await prevRes.json().catch(() => ({}));
              if (prevJson?.data) setAppliedCoupon(prevJson.data);
            }
          }
        }
      } catch {
        if (active) {
          setError("Could not load checkout items.");
        }
      } finally {
        if (active) {
          setLoading(false);
          setCheckingAuth(false);
        }
      }
    }

    init();
    return () => {
      active = false;
    };
  }, [router, directProductId, initialCoupon, statusParam, sessionId]);

  const subtotal = items.reduce((sum, item) => sum + getItemPrice(item), 0);

  async function handleApplyCoupon(e) {
    e.preventDefault();
    const code = couponInput.trim().toUpperCase();
    setCouponError("");
    if (!code) {
      setCouponError("Please enter a coupon code.");
      return;
    }

    setCouponLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/coupons/preview`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ code, subtotal }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json?.data) {
        throw new Error(json?.message || "Invalid coupon code.");
      }
      setAppliedCoupon(json.data);
      setCouponInput(code);
    } catch (err) {
      setAppliedCoupon(null);
      setCouponError(err?.message || "Could not apply coupon.");
    } finally {
      setCouponLoading(false);
    }
  }

  async function handleCheckout() {
    setError("");
    setNotice("");
    if (items.length === 0) return;

    setSubmitting(true);
    try {
      const productIds = items.map(getProductId).filter(Boolean);
      const couponCode =
        appliedCoupon?.code || couponInput.trim().toUpperCase() || undefined;

      const res = await fetch(`${API_BASE}/api/orders/checkout`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ productIds, couponCode }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data?.message || "Checkout failed.");
      }

      if (data?.checkoutUrl || data?.url) {
        window.location.href = data.checkoutUrl || data.url;
        return;
      }

      window.dispatchEvent(
        new CustomEvent("pixelmart:cart-updated", { detail: { count: 0 } }),
      );
      setNotice("Order completed. Redirecting to your library...");
      router.replace("/dashboard/buyer");
    } catch (err) {
      setError(err?.message || "Could not process checkout.");
    } finally {
      setSubmitting(false);
    }
  }

  const discountAmount = appliedCoupon
    ? Number(appliedCoupon.discountAmount || 0)
    : 0;
  const totalPayable = Math.max(
    0,
    Number((subtotal - discountAmount).toFixed(2)),
  );
  const commission = Number((totalPayable * 0.1).toFixed(2));
  const sellerShare = Number((totalPayable - commission).toFixed(2));

  if (checkingAuth) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background text-sm text-muted-foreground">
        Preparing checkout...
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <Navbar user={user} cartCount={items.length} />

      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-8 px-4 py-10 sm:px-6 lg:px-8">
        <div>
          <Link
            href="/cart"
            className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition hover:text-primary"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Cart
          </Link>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-foreground">
            Checkout
          </h1>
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

        {notice && (
          <div
            role="status"
            className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-primary/30 bg-accent px-4 py-3 text-sm text-foreground"
          >
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-primary" />
              <span>{notice}</span>
            </div>
            <Link href="/dashboard/buyer">
              <Button className="h-8 px-3 text-xs">
                Go to Buyer Dashboard
              </Button>
            </Link>
          </div>
        )}

        {loading ? (
          <div className="h-64 animate-pulse rounded-3xl border border-border bg-muted/60" />
        ) : items.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-border bg-card p-12 text-center">
            <h2 className="text-lg font-bold text-foreground">
              No items to checkout
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Add an approved digital asset to your cart first.
            </p>
            <Link href="/catalog" className="mt-5 inline-block">
              <Button className="h-10 px-5">Browse Catalog</Button>
            </Link>
          </div>
        ) : (
          <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
            <section className="space-y-4 rounded-3xl border border-border bg-card p-6 shadow-xs">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-foreground">Items</h2>
                <Badge variant="secondary">{items.length} assets</Badge>
              </div>

              <div className="divide-y divide-border">
                {items.map((item, idx) => {
                  const pid = getProductId(item) || String(idx);
                  const prod =
                    item?.productId && typeof item.productId === "object"
                      ? item.productId
                      : item;
                  const title = prod?.title || item?.title || "Digital Asset";
                  const unitPrice = getItemPrice(item);

                  return (
                    <div
                      key={pid}
                      className="flex items-center justify-between gap-4 py-3.5"
                    >
                      <div>
                        <p className="font-semibold text-foreground">{title}</p>
                        <p className="text-xs text-muted-foreground">
                          Instant commercial license
                        </p>
                      </div>
                      <span className="font-bold text-foreground">
                        ${unitPrice.toFixed(2)}
                      </span>
                    </div>
                  );
                })}
              </div>

              <div className="flex items-center gap-2.5 rounded-2xl border border-border bg-muted/40 p-4 text-xs text-muted-foreground">
                <ShieldCheck className="h-4 w-4 shrink-0 text-primary" />
                <span>
                  Platform fee: 10% (${commission.toFixed(2)}) · Creator net
                  share: 90% (${sellerShare.toFixed(2)})
                </span>
              </div>
            </section>

            <aside className="h-fit space-y-5 rounded-3xl border border-border bg-card p-6 shadow-xs">
              <h2 className="text-lg font-bold text-foreground">
                Payment Summary
              </h2>

              <form onSubmit={handleApplyCoupon} className="space-y-2">
                <label className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                  <TicketPercent className="h-3.5 w-3.5 text-primary" />
                  Coupon Code
                </label>
                <div className="flex gap-2">
                  <Input
                    value={couponInput}
                    onChange={(e) =>
                      setCouponInput(e.target.value.toUpperCase())
                    }
                    placeholder="PIXEL20"
                    className="h-9 uppercase"
                  />
                  <Button
                    type="submit"
                    variant="secondary"
                    disabled={couponLoading}
                    className="h-9 px-3.5 text-xs"
                  >
                    {couponLoading ? "..." : "Apply"}
                  </Button>
                </div>
                {couponError && (
                  <p className="text-xs text-destructive">{couponError}</p>
                )}
                {appliedCoupon && (
                  <div className="flex items-center justify-between rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 text-xs text-emerald-700">
                    <span className="font-mono font-semibold">
                      {appliedCoupon.code} (-${discountAmount.toFixed(2)})
                    </span>
                    <button
                      type="button"
                      onClick={() => setAppliedCoupon(null)}
                      aria-label="Remove coupon"
                      className="cursor-pointer hover:text-emerald-950"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}
              </form>

              <div className="space-y-2 text-sm">
                <div className="flex justify-between text-muted-foreground">
                  <span>Subtotal</span>
                  <span>${subtotal.toFixed(2)}</span>
                </div>
                {discountAmount > 0 && (
                  <div className="flex justify-between text-emerald-700">
                    <span>Discount ({appliedCoupon.code})</span>
                    <span>-${discountAmount.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between border-t border-border pt-3 text-base font-extrabold text-foreground">
                  <span>Total Payable</span>
                  <span>${totalPayable.toFixed(2)}</span>
                </div>
              </div>

              <Button
                onClick={handleCheckout}
                disabled={submitting}
                className="h-11 w-full"
              >
                <CreditCard className="h-4 w-4" />
                {submitting ? "Processing..." : "Complete Purchase"}
              </Button>
            </aside>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-background text-sm text-muted-foreground">
          Loading checkout...
        </div>
      }
    >
      <CheckoutContent />
    </Suspense>
  );
}

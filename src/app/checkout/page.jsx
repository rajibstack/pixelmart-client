"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  ShieldCheck,
  CreditCard,
  Lock,
  AlertCircle,
  CheckCircle2,
  ArrowRight,
} from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Input } from "@/components/ui/Input";
import { authClient } from "@/lib/auth-client";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const fallbackProduct = {
  _id: "pm-101",
  title: "SaaS Analytics UI Kit",
  category: "UI Kits",
  price: 49,
  discountPrice: 39,
  sellerName: "Studio Nova",
  fileType: "FIG",
  thumbnail: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&q=80",
};

function CheckoutContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const productId = searchParams.get("productId") || "";

  const [user, setUser] = useState(null);
  const [product, setProduct] = useState(null);
  const [billingEmail, setBillingEmail] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("stripe");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadCheckout() {
      try {
        const session = await authClient.getSession();
        if (!active) return;

        const currentUser = session?.data?.user || null;
        if (!currentUser) {
          const next = productId
            ? `/checkout?productId=${encodeURIComponent(productId)}`
            : "/checkout";
          router.replace(`/login?next=${encodeURIComponent(next)}`);
          return;
        }

        setUser(currentUser);
        setBillingEmail(currentUser.email || "");

        if (productId) {
          const res = await fetch(`${API_BASE}/api/products/${productId}`);
          if (res.ok) {
            const data = await res.json();
            const item = data?.product || data;
            if (active && item?._id) {
              setProduct(item);
              return;
            }
          }
        }
      } catch {
      } finally {
        if (active) {
          setProduct((prev) => prev || { ...fallbackProduct, _id: productId || "pm-101" });
          setLoading(false);
        }
      }
    }

    loadCheckout();
    return () => {
      active = false;
    };
  }, [productId, router]);

  async function handleCheckoutSubmit(e) {
    e.preventDefault();
    setError("");

    if (!billingEmail.trim()) {
      setError("Billing email is required.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(`${API_BASE}/api/payments/create-checkout-session`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          productId: product._id,
          billingEmail: billingEmail.trim(),
          paymentMethod,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data?.message || "Could not initialize payment session.");
        return;
      }

      if (data?.url) {
        window.location.href = data.url;
        return;
      }

      router.push(
        `/payment/success?orderId=${encodeURIComponent(data?.orderId || "ORD-DEMO")}`
      );
    } catch {
      setError("Payment service is unavailable right now. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (loading || !product) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background text-sm text-muted-foreground">
        Preparing secure checkout...
      </div>
    );
  }

  const regularPrice = Number(product.price || 0);
  const finalPrice = Number(product.discountPrice ?? product.price ?? 0);
  const discount = Math.max(0, regularPrice - finalPrice);

  return (
    <div className="flex min-h-screen flex-col bg-muted/30 text-foreground">
      <Navbar />

      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 px-4 py-10 sm:px-6 lg:px-8">
        <div>
          <Link
            href={productId ? `/products/${productId}` : "/catalog"}
            className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition hover:text-primary"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Product
          </Link>
        </div>

        <section className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
          <form
            onSubmit={handleCheckoutSubmit}
            className="space-y-6 rounded-3xl border border-border bg-card p-6 shadow-xs sm:p-8"
          >
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-2 rounded-full border border-border bg-muted/60 px-3 py-1 font-mono text-[11px] font-medium text-muted-foreground">
                <Lock className="h-3.5 w-3.5 text-primary" />
                <span>Encrypted Checkout</span>
              </div>
              <h1 className="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
                Complete Your Order
              </h1>
              <p className="text-sm text-muted-foreground">
                Signed in as {user?.name || user?.email}. Instant license delivery after
                payment confirmation.
              </p>
            </div>

            {error && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div className="space-y-1.5">
              <label htmlFor="billing-email" className="text-sm font-medium text-foreground">
                Billing & License Delivery Email
              </label>
              <Input
                id="billing-email"
                type="email"
                required
                value={billingEmail}
                onChange={(e) => setBillingEmail(e.target.value)}
                placeholder="you@example.com"
                className="h-10"
              />
            </div>

            <div className="space-y-3">
              <p className="text-sm font-medium text-foreground">Payment Gateway</p>
              <div className="grid gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => setPaymentMethod("stripe")}
                  className={`flex cursor-pointer items-center gap-3 rounded-2xl border p-4 text-left transition ${
                    paymentMethod === "stripe"
                      ? "border-primary bg-accent/60"
                      : "border-border bg-background hover:bg-muted/50"
                  }`}
                >
                  <CreditCard className="h-5 w-5 text-primary" />
                  <div>
                    <p className="text-sm font-bold text-foreground">Stripe Card</p>
                    <p className="text-xs text-muted-foreground">Visa, Mastercard, Amex</p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMethod("sslcommerz")}
                  className={`flex cursor-pointer items-center gap-3 rounded-2xl border p-4 text-left transition ${
                    paymentMethod === "sslcommerz"
                      ? "border-primary bg-accent/60"
                      : "border-border bg-background hover:bg-muted/50"
                  }`}
                >
                  <ShieldCheck className="h-5 w-5 text-primary" />
                  <div>
                    <p className="text-sm font-bold text-foreground">SSLCommerz</p>
                    <p className="text-xs text-muted-foreground">bKash, Nagad, Local Bank</p>
                  </div>
                </button>
              </div>
            </div>

            <Button type="submit" disabled={submitting} className="h-11 w-full">
              {submitting ? "Redirecting to payment..." : `Pay $${finalPrice.toFixed(2)} Now`}
              <ArrowRight className="h-4 w-4" />
            </Button>
          </form>

          <aside className="h-fit space-y-5 rounded-3xl border border-border bg-card p-6 shadow-xs">
            <h2 className="text-lg font-bold text-foreground">Order Summary</h2>

            <div className="flex gap-3.5 rounded-2xl border border-border bg-muted/30 p-3">
              <img
                src={product.thumbnail}
                alt={product.title}
                className="h-16 w-20 rounded-xl object-cover"
              />
              <div className="min-w-0 space-y-1">
                <Badge variant="secondary" className="text-[10px]">
                  {product.category}
                </Badge>
                <p className="truncate text-sm font-bold text-foreground">{product.title}</p>
                <p className="text-xs text-muted-foreground">
                  by {product.sellerName} · {product.fileType}
                </p>
              </div>
            </div>

            <div className="space-y-2.5 border-t border-border pt-4 text-sm">
              <div className="flex justify-between text-muted-foreground">
                <span>Subtotal</span>
                <span>${regularPrice.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>Discount</span>
                <span>-${discount.toFixed(2)}</span>
              </div>
              <div className="flex justify-between border-t border-border pt-3 text-base font-extrabold text-foreground">
                <span>Total Payable</span>
                <span>${finalPrice.toFixed(2)}</span>
              </div>
            </div>

            <div className="flex items-start gap-2 rounded-xl bg-accent/60 p-3 text-xs text-foreground">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
              <span>
                Includes commercial usage license and instant access in your Buyer
                Dashboard.
              </span>
            </div>
          </aside>
        </section>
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
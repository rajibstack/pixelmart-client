"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Package,
  CheckCircle2,
  Clock,
  XCircle,
  ShoppingBag,
  Wallet,
  Star,
  Plus,
  ArrowUpRight,
  AlertCircle,
  ShieldCheck,
  Send,
} from "lucide-react";
import { DashboardPageShell } from "@/components/layout/DashboardPageShell";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Input } from "@/components/ui/Input";
import { VerifiedSellerBadge } from "@/components/ui/VerifiedSellerBadge";

const API_BASE = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000").replace(
  /\/+$/,
  ""
);

function extractProducts(payload) {
  if (Array.isArray(payload?.products)) return payload.products;
  if (Array.isArray(payload?.data?.products)) return payload.data.products;
  if (Array.isArray(payload?.data)) return payload.data;
  return [];
}

function extractSales(payload) {
  if (Array.isArray(payload?.sales)) return payload.sales;
  if (Array.isArray(payload?.data?.sales)) return payload.data.sales;
  if (Array.isArray(payload?.data)) return payload.data;
  return [];
}

export default function SellerDashboardOverviewPage() {
  const [products, setProducts] = useState([]);
  const [sales, setSales] = useState([]);
  const [dashboardPayload, setDashboardPayload] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [verificationState, setVerificationState] = useState({
    status: "unverified",
    isVerifiedSeller: false,
    verification: null,
  });
  const [verifyForm, setVerifyForm] = useState({
    legalName: "",
    storeName: "",
    portfolioUrl: "",
    documentRef: "",
    notes: "",
  });
  const [verifySubmitting, setVerifySubmitting] = useState(false);
  const [verifyNotice, setVerifyNotice] = useState("");
  const [verifyError, setVerifyError] = useState("");

  const loadVerification = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE}/api/seller-verifications/me`, {
        credentials: "include",
        cache: "no-store",
      });
      if (!res.ok) return;
      const json = await res.json().catch(() => ({}));
      const data = json?.data || {};
      setVerificationState({
        status: data.status || data.verification?.status || "unverified",
        isVerifiedSeller: Boolean(data.isVerifiedSeller),
        verification: data.verification || null,
      });
      if (data.verification) {
        setVerifyForm({
          legalName: data.verification.legalName || "",
          storeName: data.verification.storeName || "",
          portfolioUrl: data.verification.portfolioUrl || "",
          documentRef: data.verification.documentRef || "",
          notes: data.verification.notes || "",
        });
      }
    } catch {
      // Ignore optional verification fetch error
    }
  }, []);

  useEffect(() => {
    let active = true;

    async function loadOverview() {
      try {
        const [dashRes, prodRes, salesRes] = await Promise.all([
          fetch(`${API_BASE}/api/seller/dashboard`, {
            credentials: "include",
            cache: "no-store",
          }).catch(() => null),
          fetch(`${API_BASE}/api/seller/products`, {
            credentials: "include",
            cache: "no-store",
          }),
          fetch(`${API_BASE}/api/seller/sales`, {
            credentials: "include",
            cache: "no-store",
          }).catch(() => null),
        ]);

        if (!active) return;

        if (!prodRes.ok) {
          const err = await prodRes.json().catch(() => ({}));
          throw new Error(err?.message || "Failed to load seller products.");
        }

        const prodData = await prodRes.json().catch(() => ({}));
        setProducts(extractProducts(prodData));

        if (dashRes?.ok) {
          const dJson = await dashRes.json().catch(() => ({}));
          setDashboardPayload(
            dJson?.data && typeof dJson.data === "object" ? dJson.data : dJson
          );
        }

        if (salesRes?.ok) {
          const sJson = await salesRes.json().catch(() => ({}));
          setSales(extractSales(sJson));
        }

        await loadVerification();
      } catch (err) {
        if (active) setError(err?.message || "Could not load seller overview.");
      } finally {
        if (active) setLoading(false);
      }
    }

    loadOverview();
    return () => {
      active = false;
    };
  }, [loadVerification]);

  async function handleVerificationSubmit(e) {
    e.preventDefault();
    setVerifyError("");
    setVerifyNotice("");

    if (
      !verifyForm.legalName.trim() ||
      !verifyForm.storeName.trim() ||
      !verifyForm.documentRef.trim()
    ) {
      setVerifyError("Legal name, store name, and document reference are required.");
      return;
    }

    setVerifySubmitting(true);
    try {
      const res = await fetch(`${API_BASE}/api/seller-verifications/submit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(verifyForm),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(json?.message || "Failed to submit verification.");
      }
      setVerifyNotice(
        json?.message || "Verification request submitted for admin review."
      );
      await loadVerification();
    } catch (err) {
      setVerifyError(err?.message || "Submission failed.");
    } finally {
      setVerifySubmitting(false);
    }
  }

  const metrics = useMemo(() => {
    const normalizeStatus = (s) => String(s || "Pending").toLowerCase();
    const totalProducts = products.length;
    const approvedProducts = products.filter(
      (p) => normalizeStatus(p.status) === "approved"
    ).length;
    const pendingProducts = products.filter(
      (p) => normalizeStatus(p.status) === "pending"
    ).length;
    const rejectedProducts = products.filter(
      (p) => normalizeStatus(p.status) === "rejected"
    ).length;

    const paidSales = sales.filter((s) => {
      const st = String(s.paymentStatus || s.status || "paid").toLowerCase();
      return st === "paid" || st === "completed" || st === "succeeded";
    });

    const totalSalesCount =
      paidSales.length > 0
        ? paidSales.reduce((acc, r) => acc + Math.max(1, Number(r.quantity ?? 1)), 0)
        : products.reduce((acc, p) => acc + Number(p.totalSales ?? 0), 0);

    const netEarnings =
      paidSales.length > 0
        ? paidSales.reduce((sum, r) => {
            if (typeof r.sellerShare === "number") return sum + r.sellerShare;
            const qty = Math.max(1, Number(r.quantity ?? 1));
            const gross =
              r.grossAmount != null
                ? Number(r.grossAmount)
                : Number(r.price ?? r.amount ?? 0) *
                  (r.price != null && r.amount == null ? qty : 1);
            return sum + gross * 0.9;
          }, 0)
        : Number(dashboardPayload?.stats?.estimatedEarnings ?? 0);

    const ratedProducts = products.filter(
      (p) => Number(p.rating ?? p.averageRating ?? 0) > 0
    );
    const avgRating =
      ratedProducts.length > 0
        ? ratedProducts.reduce(
            (sum, p) => sum + Number(p.rating ?? p.averageRating ?? 0),
            0
          ) / ratedProducts.length
        : Number(dashboardPayload?.stats?.averageRating ?? 0);

    const monthMap = new Map();
    for (const row of paidSales) {
      const rawDate = row.purchaseDate || row.createdAt || row.date;
      const d = rawDate ? new Date(rawDate) : null;
      const key =
        d && !Number.isNaN(d.getTime())
          ? `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`
          : "Current";
      const gross =
        row.grossAmount != null
          ? Number(row.grossAmount)
          : Number(row.price ?? row.amount ?? 0);
      const net = typeof row.sellerShare === "number" ? row.sellerShare : gross * 0.9;
      const qty = Math.max(1, Number(row.quantity ?? 1));

      const prev = monthMap.get(key) || { month: key, sales: 0, gross: 0, earnings: 0 };
      monthMap.set(key, {
        month: key,
        sales: prev.sales + qty,
        gross: prev.gross + gross,
        earnings: prev.earnings + net,
      });
    }

    const monthlySeries =
      monthMap.size > 0
        ? Array.from(monthMap.values()).sort((a, b) => a.month.localeCompare(b.month))
        : Array.isArray(dashboardPayload?.monthlySeries)
          ? dashboardPayload.monthlySeries.map((m) => ({
              month: m.month,
              sales: Number(m.sales ?? 0),
              gross: Number(m.gross ?? Number(m.earnings || 0) / 0.9),
              earnings: Number(m.earnings ?? 0),
            }))
          : [];

    const bestSellers = [...products]
      .sort(
        (a, b) =>
          Number(b.totalSales ?? b.salesCount ?? 0) -
          Number(a.totalSales ?? a.salesCount ?? 0)
      )
      .slice(0, 5);

    return {
      totalProducts,
      approvedProducts,
      pendingProducts,
      rejectedProducts,
      totalSalesCount,
      netEarnings,
      avgRating,
      monthlySeries,
      bestSellers,
    };
  }, [products, sales, dashboardPayload]);

  const maxEarnings = Math.max(
    1,
    ...metrics.monthlySeries.map((m) => Number(m.earnings || 0))
  );
  const maxSales = Math.max(1, ...metrics.monthlySeries.map((m) => Number(m.sales || 0)));

  return (
    <DashboardPageShell
      allowedRoles={["seller"]}
      loginNextPath="/dashboard/seller"
      loadingText="Loading seller dashboard..."
    >
      {(user) => (
        <div className="min-w-0 space-y-7">
          <section className="flex flex-wrap items-center justify-between gap-5 rounded-3xl border border-border bg-card p-6 shadow-xs sm:p-7">
            <div className="min-w-0 space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="secondary" className="font-mono text-[11px] uppercase">
                  Creator Studio
                </Badge>
                <VerifiedSellerBadge verified={verificationState.isVerifiedSeller} />
              </div>
              <h1 className="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
                Welcome back,{" "}
                <span className="bg-[image:var(--brand-gradient)] bg-clip-text text-transparent">
                  {user?.name || "Seller"}
                </span>
              </h1>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Live product approvals, order revenue, ratings, and best sellers.
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap gap-2.5">
              <Link href="/dashboard/seller/products">
                <Button variant="secondary" className="h-10 px-4 text-xs">
                  My Products
                </Button>
              </Link>
              <Link href="/dashboard/seller/products/add">
                <Button className="h-10 px-4 text-xs">
                  <Plus className="h-4 w-4" />
                  Add Product
                </Button>
              </Link>
            </div>
          </section>

          {error && (
            <div className="flex items-center gap-2.5 rounded-2xl border border-destructive/30 bg-destructive/10 px-4 py-3.5 text-sm text-destructive">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <section className="grid min-w-0 gap-5 sm:grid-cols-2 xl:grid-cols-4">
            <div className="min-w-0 rounded-2xl border border-border bg-card p-5 shadow-xs sm:p-6">
              <div className="flex items-center justify-between pb-2">
                <span className="text-xs font-medium text-muted-foreground">
                  Total Products
                </span>
                <Package className="h-4 w-4 text-primary" />
              </div>
              <p className="truncate text-2xl font-extrabold text-foreground">
                {metrics.totalProducts}
              </p>
            </div>

            <div className="min-w-0 rounded-2xl border border-border bg-card p-5 shadow-xs sm:p-6">
              <div className="flex items-center justify-between pb-2">
                <span className="text-xs font-medium text-muted-foreground">Approved</span>
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              </div>
              <p className="truncate text-2xl font-extrabold text-foreground">
                {metrics.approvedProducts}
              </p>
            </div>

            <div className="min-w-0 rounded-2xl border border-border bg-card p-5 shadow-xs sm:p-6">
              <div className="flex items-center justify-between pb-2">
                <span className="text-xs font-medium text-muted-foreground">
                  Pending Review
                </span>
                <Clock className="h-4 w-4 text-amber-500" />
              </div>
              <p className="truncate text-2xl font-extrabold text-foreground">
                {metrics.pendingProducts}
              </p>
            </div>

            <div className="min-w-0 rounded-2xl border border-border bg-card p-5 shadow-xs sm:p-6">
              <div className="flex items-center justify-between pb-2">
                <span className="text-xs font-medium text-muted-foreground">Rejected</span>
                <XCircle className="h-4 w-4 text-destructive" />
              </div>
              <p className="truncate text-2xl font-extrabold text-foreground">
                {metrics.rejectedProducts}
              </p>
            </div>
          </section>

          <section className="grid min-w-0 gap-5 sm:grid-cols-3">
            <div className="min-w-0 rounded-2xl border border-border bg-card p-5 shadow-xs sm:p-6">
              <div className="flex items-center justify-between pb-2">
                <span className="text-xs font-medium text-muted-foreground">Total Sales</span>
                <ShoppingBag className="h-4 w-4 text-primary" />
              </div>
              <p className="truncate text-2xl font-extrabold text-foreground">
                {metrics.totalSalesCount}
              </p>
            </div>

            <div className="min-w-0 rounded-2xl border border-border bg-card p-5 shadow-xs sm:p-6">
              <div className="flex items-center justify-between pb-2">
                <span className="text-xs font-medium text-muted-foreground">
                  Estimated Earnings (90%)
                </span>
                <Wallet className="h-4 w-4 text-primary" />
              </div>
              <p className="truncate text-2xl font-extrabold text-primary">
                ${metrics.netEarnings.toFixed(2)}
              </p>
            </div>

            <div className="min-w-0 rounded-2xl border border-border bg-card p-5 shadow-xs sm:p-6">
              <div className="flex items-center justify-between pb-2">
                <span className="text-xs font-medium text-muted-foreground">
                  Average Rating
                </span>
                <Star className="h-4 w-4 fill-primary text-primary" />
              </div>
              <p className="truncate text-2xl font-extrabold text-foreground">
                {metrics.avgRating > 0 ? metrics.avgRating.toFixed(2) : "0.00"}
              </p>
            </div>
          </section>

          <section className="grid min-w-0 gap-6 lg:grid-cols-3">
            <div className="min-w-0 rounded-3xl border border-border bg-card p-6 shadow-xs lg:col-span-2 sm:p-7">
              <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-lg font-bold text-foreground">
                  Monthly Sales & Net Earnings
                </h2>
                <Link
                  href="/dashboard/seller/earnings"
                  className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                >
                  Earnings Ledger
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              {loading ? (
                <p className="py-10 text-center text-sm text-muted-foreground">
                  Calculating chart statistics...
                </p>
              ) : metrics.monthlySeries.length === 0 ? (
                <p className="rounded-2xl border border-dashed border-border bg-muted/30 p-8 text-center text-sm text-muted-foreground">
                  No completed monthly orders yet.
                </p>
              ) : (
                <div className="space-y-4">
                  {metrics.monthlySeries.map((row) => {
                    const earnPct = Math.round(
                      (Number(row.earnings || 0) / maxEarnings) * 100
                    );
                    const salesPct = Math.round(
                      (Number(row.sales || 0) / maxSales) * 100
                    );
                    return (
                      <div key={row.month} className="space-y-1.5">
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                          <span className="font-mono font-semibold text-foreground">
                            {row.month}
                          </span>
                          <span className="text-muted-foreground">
                            {row.sales} sales ·{" "}
                            <strong className="text-foreground">
                              ${Number(row.earnings || 0).toFixed(2)}
                            </strong>
                          </span>
                        </div>
                        <div className="h-2.5 w-full overflow-hidden rounded-full bg-muted">
                          <div
                            className="h-full rounded-full bg-primary transition-all"
                            style={{ width: `${Math.max(earnPct, 4)}%` }}
                          />
                        </div>
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted/70">
                          <div
                            className="h-full rounded-full bg-primary/50 transition-all"
                            style={{ width: `${Math.max(salesPct, 2)}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="min-w-0 rounded-3xl border border-border bg-card p-6 shadow-xs sm:p-7">
              <h2 className="mb-5 text-lg font-bold text-foreground">
                Best-Selling Products
              </h2>
              {loading ? (
                <p className="py-8 text-center text-sm text-muted-foreground">Loading...</p>
              ) : metrics.bestSellers.length === 0 ? (
                <p className="text-sm text-muted-foreground">No products available yet.</p>
              ) : (
                <ul className="space-y-3">
                  {metrics.bestSellers.map((prod, idx) => (
                    <li
                      key={String(prod._id || prod.id || idx)}
                      className="flex items-center justify-between gap-3 rounded-2xl border border-border bg-background p-3.5"
                    >
                      <div className="min-w-0 space-y-0.5">
                        <p className="truncate text-sm font-semibold text-foreground">
                          {prod.title}
                        </p>
                        <p className="truncate text-xs text-muted-foreground">
                          {prod.category}
                        </p>
                      </div>
                      <span className="shrink-0 rounded-full bg-accent px-2.5 py-1 font-mono text-xs font-semibold text-foreground">
                        {Number(prod.totalSales ?? prod.salesCount ?? 0)} sold
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>

          <section className="min-w-0 rounded-3xl border border-border bg-card p-6 shadow-xs sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex min-w-0 items-center gap-3">
                <ShieldCheck className="h-5 w-5 shrink-0 text-primary" />
                <div className="min-w-0 space-y-0.5">
                  <h2 className="text-lg font-bold text-foreground">
                    Seller Verification
                  </h2>
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    Submit your identity, store, and portfolio details to earn the Verified Seller badge.
                  </p>
                </div>
              </div>
              <div className="flex shrink-0 flex-wrap items-center gap-2">
                <VerifiedSellerBadge verified={verificationState.isVerifiedSeller} />
                <Badge
                  variant={
                    verificationState.status === "verified"
                      ? "default"
                      : verificationState.status === "rejected"
                        ? "destructive"
                        : "secondary"
                  }
                  className="capitalize"
                >
                  {verificationState.status}
                </Badge>
              </div>
            </div>

            {verificationState.status === "rejected" &&
              verificationState.verification?.rejectionReason && (
                <div className="mt-5 rounded-2xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-xs text-destructive">
                  <strong>Rejection reason:</strong>{" "}
                  {verificationState.verification.rejectionReason}
                </div>
              )}

            {verifyError && (
              <div className="mt-5 rounded-2xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-xs text-destructive">
                {verifyError}
              </div>
            )}

            {verifyNotice && (
              <div className="mt-5 rounded-2xl border border-primary/30 bg-accent px-4 py-3 text-xs text-foreground">
                {verifyNotice}
              </div>
            )}

            <form
              onSubmit={handleVerificationSubmit}
              className="mt-6 grid gap-5 sm:grid-cols-2"
            >
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-muted-foreground">
                  Legal Name *
                </label>
                <Input
                  value={verifyForm.legalName}
                  onChange={(e) =>
                    setVerifyForm((prev) => ({ ...prev, legalName: e.target.value }))
                  }
                  placeholder="Full legal name"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-muted-foreground">
                  Store Name *
                </label>
                <Input
                  value={verifyForm.storeName}
                  onChange={(e) =>
                    setVerifyForm((prev) => ({ ...prev, storeName: e.target.value }))
                  }
                  placeholder="PixelMart Studio"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-muted-foreground">
                  Portfolio / Website URL
                </label>
                <Input
                  type="url"
                  value={verifyForm.portfolioUrl}
                  onChange={(e) =>
                    setVerifyForm((prev) => ({
                      ...prev,
                      portfolioUrl: e.target.value,
                    }))
                  }
                  placeholder="https://example.com"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-muted-foreground">
                  ID / Business Document Reference *
                </label>
                <Input
                  value={verifyForm.documentRef}
                  onChange={(e) =>
                    setVerifyForm((prev) => ({
                      ...prev,
                      documentRef: e.target.value,
                    }))
                  }
                  placeholder="NID / TIN / Trade License ID"
                  required
                />
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <label className="block text-xs font-medium text-muted-foreground">
                  Additional Notes
                </label>
                <textarea
                  rows={3}
                  value={verifyForm.notes}
                  onChange={(e) =>
                    setVerifyForm((prev) => ({ ...prev, notes: e.target.value }))
                  }
                  placeholder="Briefly describe your digital assets or prior marketplace track record..."
                  className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-foreground outline-none focus:border-primary"
                />
              </div>

              <div className="flex justify-end border-t border-border pt-5 sm:col-span-2">
                <Button
                  type="submit"
                  disabled={verifySubmitting}
                  className="h-10 gap-2 px-5 text-xs"
                >
                  <Send className="h-3.5 w-3.5" />
                  {verifySubmitting
                    ? "Submitting..."
                    : verificationState.status === "rejected"
                      ? "Resubmit Verification"
                      : "Submit Verification"}
                </Button>
              </div>
            </form>
          </section>
        </div>
      )}
    </DashboardPageShell>
  );
}

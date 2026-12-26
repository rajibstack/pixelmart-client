"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ShoppingBag,
  KeyRound,
  Heart,
  Download,
  ArrowUpRight,
  AlertCircle,
} from "lucide-react";
import { DashboardPageShell } from "@/components/layout/DashboardPageShell";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/Table";

const API_BASE = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000").replace(
  /\/+$/,
  ""
);

function toSafeNumber(value) {
  const num = Number(value);
  return Number.isFinite(num) ? num : 0;
}

function normalizePurchases(payload) {
  if (Array.isArray(payload?.purchases)) return payload.purchases;
  if (Array.isArray(payload?.orders)) return payload.orders;
  if (Array.isArray(payload?.data?.purchases)) return payload.data.purchases;
  if (Array.isArray(payload?.data)) return payload.data;
  return [];
}

function extractReviews(payload) {
  if (Array.isArray(payload?.reviews)) return payload.reviews;
  if (Array.isArray(payload?.data?.reviews)) return payload.data.reviews;
  if (Array.isArray(payload?.data)) return payload.data;
  return [];
}

export default function BuyerDashboardOverviewPage() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [stats, setStats] = useState({
    purchasedAssets: 0,
    activeLicenses: 0,
    wishlistCount: 0,
    totalSpent: 0,
    totalReviews: 0,
  });
  const [recentPurchases, setRecentPurchases] = useState([]);

  useEffect(() => {
    let active = true;

    async function loadOverview() {
      try {
        const [purchasesRes, wishRes, reviewsRes] = await Promise.all([
          fetch(`${API_BASE}/api/buyer/purchases`, {
            credentials: "include",
            cache: "no-store",
          }),
          fetch(`${API_BASE}/api/wishlist`, {
            credentials: "include",
            cache: "no-store",
          }),
          fetch(`${API_BASE}/api/reviews/mine`, {
            credentials: "include",
            cache: "no-store",
          }).catch(() => null),
        ]);

        if (!active) return;

        let wishCount = 0;
        if (wishRes.ok) {
          const wData = await wishRes.json().catch(() => ({}));
          const wList =
            wData?.data ?? wData?.items ?? wData?.wishlist ?? wData?.data?.items ?? [];
          if (Array.isArray(wList)) wishCount = wList.length;
        }

        let reviewCount = 0;
        if (reviewsRes?.ok) {
          const rData = await reviewsRes.json().catch(() => ({}));
          reviewCount = extractReviews(rData).length;
        }

        if (purchasesRes.ok) {
          const pData = await purchasesRes.json().catch(() => ({}));
          const rows = normalizePurchases(pData);
          const totalSpent = rows.reduce(
            (sum, r) => sum + toSafeNumber(r?.amountNumeric ?? r?.amount ?? r?.price ?? 0),
            0
          );
          setRecentPurchases(rows.slice(0, 5));
          setStats({
            purchasedAssets: rows.length,
            activeLicenses:
              rows.filter((r) => r?.licenseKey || r?.status === "paid").length ||
              rows.length,
            wishlistCount: wishCount,
            totalSpent,
            totalReviews: reviewCount,
          });
        } else {
          setStats((prev) => ({
            ...prev,
            wishlistCount: wishCount,
            totalReviews: reviewCount,
          }));
        }
      } catch (err) {
        if (active) setError(err?.message || "Could not load buyer overview.");
      } finally {
        if (active) setLoading(false);
      }
    }

    loadOverview();
    return () => {
      active = false;
    };
  }, []);

  return (
    <DashboardPageShell
      allowedRoles={["buyer", "seller", "admin"]}
      loginNextPath="/dashboard/buyer"
      loadingText="Loading buyer dashboard..."
    >
      {(user) => (
        <div className="min-w-0 space-y-7">
          <div className="rounded-2xl border border-border bg-card px-5 py-4 shadow-xs">
            <p className="font-mono text-xs text-muted-foreground">Dashboard / Buyer</p>
            <h1 className="text-2xl font-extrabold tracking-tight text-foreground">
              Overview
            </h1>
          </div>

          <section className="flex flex-wrap items-center justify-between gap-5 rounded-3xl border border-border bg-card p-6 shadow-xs sm:p-7">
            <div className="min-w-0 space-y-1.5">
              <Badge variant="secondary" className="font-mono text-[11px] uppercase">
                Buyer Library
              </Badge>
              <h2 className="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
                Welcome back,{" "}
                <span className="bg-[image:var(--brand-gradient)] bg-clip-text text-transparent">
                  {user?.name || "Buyer"}
                </span>
              </h2>
              <p className="text-sm text-muted-foreground">{user?.email || ""}</p>
            </div>

            <div className="flex shrink-0 flex-wrap gap-2.5">
              <Link href="/become-a-seller">
                <Button variant="secondary" className="h-10 px-4 text-xs">
                  Become a Seller
                </Button>
              </Link>
              <Link href="/catalog">
                <Button className="h-10 px-4 text-xs">
                  Explore Catalog
                  <ArrowUpRight className="h-4 w-4" />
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
                  Purchased Assets
                </span>
                <ShoppingBag className="h-4 w-4 text-primary" />
              </div>
              <p className="truncate text-2xl font-extrabold text-foreground">
                {stats.purchasedAssets}
              </p>
            </div>

            <div className="min-w-0 rounded-2xl border border-border bg-card p-5 shadow-xs sm:p-6">
              <div className="flex items-center justify-between pb-2">
                <span className="text-xs font-medium text-muted-foreground">
                  Active Licenses
                </span>
                <KeyRound className="h-4 w-4 text-primary" />
              </div>
              <p className="truncate text-2xl font-extrabold text-foreground">
                {stats.activeLicenses}
              </p>
            </div>

            <div className="min-w-0 rounded-2xl border border-border bg-card p-5 shadow-xs sm:p-6">
              <div className="flex items-center justify-between pb-2">
                <span className="text-xs font-medium text-muted-foreground">
                  Saved Wishlist · {stats.totalReviews} Reviews
                </span>
                <Heart className="h-4 w-4 text-primary" />
              </div>
              <p className="truncate text-2xl font-extrabold text-foreground">
                {stats.wishlistCount}
              </p>
            </div>

            <div className="min-w-0 rounded-2xl border border-border bg-card p-5 shadow-xs sm:p-6">
              <div className="flex items-center justify-between pb-2">
                <span className="text-xs font-medium text-muted-foreground">Total Spent</span>
                <Download className="h-4 w-4 text-primary" />
              </div>
              <p className="truncate text-2xl font-extrabold text-foreground">
                ${toSafeNumber(stats.totalSpent).toFixed(2)}
              </p>
            </div>
          </section>

          <section className="min-w-0 rounded-3xl border border-border bg-card p-6 shadow-xs sm:p-7">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
              <h2 className="text-lg font-bold text-foreground">Recent Purchases</h2>
              <Link href="/dashboard/buyer/purchases">
                <Button variant="secondary" className="h-9 px-3.5 text-xs">
                  View All
                </Button>
              </Link>
            </div>

            {loading ? (
              <p className="py-8 text-center text-sm text-muted-foreground">
                Loading recent purchases...
              </p>
            ) : recentPurchases.length === 0 ? (
              <p className="rounded-2xl border border-dashed border-border bg-muted/30 p-8 text-center text-sm text-muted-foreground">
                No purchases yet.
              </p>
            ) : (
              <div className="w-full overflow-x-auto rounded-2xl border border-border/70">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/40">
                      <TableHead className="px-4 py-3.5">Asset</TableHead>
                      <TableHead className="px-4 py-3.5">License Key</TableHead>
                      <TableHead className="px-4 py-3.5">Amount</TableHead>
                      <TableHead className="px-4 py-3.5 text-right">Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {recentPurchases.map((row, idx) => {
                      const id = String(row._id || row.id || row.orderId || idx);
                      const downloadOrderId = encodeURIComponent(row.orderId || id);
                      const productParam = row.productId
                        ? `?productId=${encodeURIComponent(row.productId)}`
                        : "";
                      const downloadUrl =
                        row.downloadUrl ||
                        `${API_BASE}/api/buyer/downloads/${downloadOrderId}${productParam}`;
                      const amount = toSafeNumber(
                        row.amountNumeric ?? row.amount ?? row.price ?? 0
                      );
                      return (
                        <TableRow key={id} className="align-middle">
                          <TableCell className="px-4 py-4 font-semibold text-foreground">
                            {row.productTitle || row.title || "Digital Asset"}
                          </TableCell>
                          <TableCell className="px-4 py-4">
                            <span className="rounded-lg border border-border bg-muted/50 px-2.5 py-1 font-mono text-xs text-foreground">
                              {row.licenseKey || "PM-LICENSE"}
                            </span>
                          </TableCell>
                          <TableCell className="px-4 py-4 font-semibold text-foreground">
                            ${amount.toFixed(2)}
                          </TableCell>
                          <TableCell className="whitespace-nowrap px-4 py-4 text-right">
                            <a
                              href={downloadUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border bg-background px-3 text-xs font-medium text-foreground hover:bg-muted"
                            >
                              <Download className="h-3.5 w-3.5" />
                              Download
                            </a>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            )}
          </section>
        </div>
      )}
    </DashboardPageShell>
  );
}
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { BarChart3, DollarSign, Package, Star, ArrowUpRight } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export default function AnalyticsDashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadAnalytics() {
      setLoading(true);
      setError("");
      try {
        const res = await fetch(`${API_BASE}/api/analytics/dashboard`, {
          cache: "no-store",
        });
        const json = await res.json().catch(() => ({}));
        if (!res.ok) {
          throw new Error(json?.message || "Failed to load analytics.");
        }
        if (active) setData(json);
      } catch (err) {
        if (active) setError(err?.message || "Could not fetch dashboard stats.");
      } finally {
        if (active) setLoading(false);
      }
    }

    loadAnalytics();
    return () => {
      active = false;
    };
  }, []);

  const overview = data?.overview || {
    totalProducts: 0,
    totalSales: 0,
    revenue: 0,
    averageRating: 0,
  };

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <Navbar />

      <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-8 px-4 py-10 sm:px-6 lg:px-8">
        <section className="flex flex-wrap items-end justify-between gap-4 rounded-3xl border border-border bg-muted/40 p-6 sm:p-8">
          <div className="space-y-1.5">
            <Badge variant="secondary" className="font-mono text-[11px] uppercase">
              MongoDB Aggregation
            </Badge>
            <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
              Analytics Dashboard
            </h1>
            <p className="text-sm text-muted-foreground">
              Server-computed sales, revenue, average ratings, and asset performance.
            </p>
          </div>
          <Link href="/catalog">
            <Button variant="secondary" className="h-10 gap-1.5 px-4">
              Browse Catalog
              <ArrowUpRight className="h-4 w-4" />
            </Button>
          </Link>
        </section>

        {loading ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="h-28 animate-pulse rounded-2xl border border-border bg-muted/60"
              />
            ))}
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-rose-500/30 bg-rose-500/5 p-6 text-sm text-rose-600">
            {error}
          </div>
        ) : (
          <>
            <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-2xl border border-border bg-card p-5">
                <div className="flex items-center justify-between text-xs font-semibold text-muted-foreground">
                  <span>TOTAL REVENUE</span>
                  <DollarSign className="h-4 w-4 text-primary" />
                </div>
                <p className="mt-2 text-2xl font-extrabold">
                  ${Number(overview.revenue || 0).toLocaleString()}
                </p>
              </div>

              <div className="rounded-2xl border border-border bg-card p-5">
                <div className="flex items-center justify-between text-xs font-semibold text-muted-foreground">
                  <span>TOTAL SALES</span>
                  <BarChart3 className="h-4 w-4 text-primary" />
                </div>
                <p className="mt-2 text-2xl font-extrabold">
                  {Number(overview.totalSales || 0).toLocaleString()}
                </p>
              </div>

              <div className="rounded-2xl border border-border bg-card p-5">
                <div className="flex items-center justify-between text-xs font-semibold text-muted-foreground">
                  <span>AVG RATING</span>
                  <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                </div>
                <p className="mt-2 text-2xl font-extrabold">
                  {Number(overview.averageRating || 0).toFixed(2)}
                </p>
              </div>

              <div className="rounded-2xl border border-border bg-card p-5">
                <div className="flex items-center justify-between text-xs font-semibold text-muted-foreground">
                  <span>APPROVED ASSETS</span>
                  <Package className="h-4 w-4 text-primary" />
                </div>
                <p className="mt-2 text-2xl font-extrabold">
                  {Number(overview.totalProducts || 0).toLocaleString()}
                </p>
              </div>
            </section>

            <section className="grid gap-6 lg:grid-cols-2">
              <div className="rounded-2xl border border-border bg-card p-6">
                <h2 className="text-lg font-bold">Top Performing Products</h2>
                <div className="mt-4 space-y-3">
                  {(data?.topProducts || []).map((item) => (
                    <div
                      key={item._id}
                      className="flex items-center justify-between rounded-xl border border-border/70 bg-muted/30 px-4 py-3 text-sm"
                    >
                      <div>
                        <p className="font-semibold">{item.title}</p>
                        <p className="text-xs text-muted-foreground">
                          {item.category} · {item.salesCount} sales · ★ {item.averageRating}
                        </p>
                      </div>
                      <span className="font-mono text-sm font-bold text-primary">
                        ${item.revenue}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-border bg-card p-6">
                <h2 className="text-lg font-bold">Category Breakdown</h2>
                <div className="mt-4 space-y-3">
                  {(data?.byCategory || []).map((cat) => (
                    <div
                      key={cat.category}
                      className="flex items-center justify-between rounded-xl border border-border/70 bg-muted/30 px-4 py-3 text-sm"
                    >
                      <div>
                        <p className="font-semibold">{cat.category}</p>
                        <p className="text-xs text-muted-foreground">
                          {cat.productsCount} assets · {cat.totalSales} sales · ★ {cat.avgRating}
                        </p>
                      </div>
                      <span className="font-mono text-sm font-bold">
                        ${cat.revenue}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          </>
        )}
      </main>

      <Footer />
    </div>
  );
}
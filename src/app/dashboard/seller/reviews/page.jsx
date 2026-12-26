"use client";

import { useEffect, useMemo, useState } from "react";
import { Star, MessageSquare, AlertCircle } from "lucide-react";
import { DashboardPageShell } from "@/components/layout/DashboardPageShell";
import { Badge } from "@/components/ui/Badge";

const API_BASE = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000").replace(
  /\/+$/,
  ""
);

function extractReviews(payload) {
  if (Array.isArray(payload?.reviews)) return payload.reviews;
  if (Array.isArray(payload?.data?.reviews)) return payload.data.reviews;
  if (Array.isArray(payload?.data)) return payload.data;
  return [];
}

export default function SellerReviewsPage() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [productFilter, setProductFilter] = useState("all");
  const [ratingFilter, setRatingFilter] = useState("all");
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const res = await fetch(`${API_BASE}/api/reviews/seller`, {
          credentials: "include",
          cache: "no-store",
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          throw new Error(data?.message || "Failed to load reviews.");
        }
        if (active) {
          setReviews(extractReviews(data));
          setError("");
        }
      } catch (err) {
        if (active) setError(err?.message || "Could not fetch customer reviews.");
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  const productOptions = useMemo(() => {
    const map = new Map();
    for (const r of reviews) {
      const pid = String(r.productId || r.productTitle || "");
      if (pid) map.set(pid, r.productTitle || pid);
    }
    return Array.from(map.entries());
  }, [reviews]);

  const filtered = useMemo(() => {
    return reviews.filter((r) => {
      const pid = String(r.productId || r.productTitle || "");
      const matchProduct = productFilter === "all" || pid === productFilter;
      const matchRating =
        ratingFilter === "all" || Number(r.rating) === Number(ratingFilter);
      return matchProduct && matchRating;
    });
  }, [reviews, productFilter, ratingFilter]);

  return (
    <DashboardPageShell
      allowedRoles={["seller"]}
      loginNextPath="/dashboard/seller/reviews"
      backHref="/dashboard/seller"
      backLabel="Overview"
      loadingText="Loading customer reviews..."
    >
      <div className="min-w-0 space-y-7">
        <section className="flex flex-wrap items-end justify-between gap-5 rounded-3xl border border-border bg-card p-6 shadow-xs sm:p-7">
          <div className="min-w-0 space-y-1.5">
            <Badge variant="secondary" className="font-mono text-[11px] uppercase">
              Feedback
            </Badge>
            <h1 className="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
              Product Reviews
            </h1>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Read-only buyer reviews for your published products.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <select
              value={productFilter}
              onChange={(e) => setProductFilter(e.target.value)}
              className="rounded-xl border border-border bg-background px-3.5 py-2 text-sm text-foreground"
            >
              <option value="all">All Products</option>
              {productOptions.map(([pid, title]) => (
                <option key={pid} value={pid}>
                  {title}
                </option>
              ))}
            </select>

            <select
              value={ratingFilter}
              onChange={(e) => setRatingFilter(e.target.value)}
              className="rounded-xl border border-border bg-background px-3.5 py-2 text-sm text-foreground"
            >
              <option value="all">All Ratings</option>
              <option value="5">5 Stars</option>
              <option value="4">4 Stars</option>
              <option value="3">3 Stars</option>
              <option value="2">2 Stars</option>
              <option value="1">1 Star</option>
            </select>
          </div>
        </section>

        {error && (
          <div className="flex items-center gap-2.5 rounded-2xl border border-destructive/30 bg-destructive/10 px-4 py-3.5 text-sm text-destructive">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <section className="space-y-4 rounded-3xl border border-border bg-card p-6 shadow-xs sm:p-7">
          {loading ? (
            <p className="py-10 text-center text-sm text-muted-foreground">
              Loading reviews...
            </p>
          ) : filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-muted/30 px-6 py-14 text-center">
              <MessageSquare className="mb-3 h-10 w-10 text-muted-foreground" />
              <p className="text-sm text-muted-foreground">No matching reviews found.</p>
            </div>
          ) : (
            filtered.map((rev) => (
              <article
                key={String(rev._id || rev.id)}
                className="space-y-3 rounded-2xl border border-border bg-background p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="min-w-0 space-y-0.5">
                    <p className="truncate font-semibold text-foreground">
                      {rev.productTitle || "Digital Asset"}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      by {rev.reviewerName || "Verified Buyer"}
                    </p>
                  </div>
                  <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-accent px-3 py-1 text-xs font-semibold text-foreground">
                    <Star className="h-3.5 w-3.5 fill-primary text-primary" />
                    {Number(rev.rating || 0).toFixed(1)}
                  </span>
                </div>
                <p className="text-sm leading-relaxed text-foreground/90">
                  {rev.comment || "—"}
                </p>
              </article>
            ))
          )}
        </section>
      </div>
    </DashboardPageShell>
  );
}
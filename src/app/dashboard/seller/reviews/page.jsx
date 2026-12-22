"use client";

import { useEffect, useMemo, useState } from "react";
import { Star, MessageSquare } from "lucide-react";
import { DashboardPageShell } from "@/components/layout/DashboardPageShell";
import { Badge } from "@/components/ui/Badge";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export default function SellerReviewsPage() {
  const [reviews, setReviews] = useState([]);
  const [ratingFilter, setRatingFilter] = useState("all");

  useEffect(() => {
    let active = true;
    async function load() {
      const res = await fetch(`${API_BASE}/api/reviews/seller`, {
        credentials: "include",
        cache: "no-store",
      });
      if (res.ok) {
        const data = await res.json();
        if (active) {
          setReviews(Array.isArray(data?.reviews) ? data.reviews : []);
        }
      }
    }
    load().catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(() => {
    if (ratingFilter === "all") return reviews;
    const target = Number(ratingFilter);
    return reviews.filter((r) => Number(r.rating) === target);
  }, [reviews, ratingFilter]);

  return (
    <DashboardPageShell
      allowedRoles={["seller"]}
      loginNextPath="/dashboard/seller/reviews"
      backHref="/dashboard/seller"
      backLabel="Overview"
      loadingText="Loading customer reviews..."
    >
      <section className="flex flex-wrap items-end justify-between gap-4 rounded-3xl border border-border bg-card p-6 shadow-xs">
        <div>
          <Badge variant="secondary" className="font-mono text-[11px] uppercase">
            Feedback
          </Badge>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
            Product Reviews
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Read-only buyer reviews for your published products.
          </p>
        </div>
        <select
          value={ratingFilter}
          onChange={(e) => setRatingFilter(e.target.value)}
          className="rounded-xl border border-border bg-background px-3.5 py-2 text-sm"
        >
          <option value="all">All Ratings</option>
          <option value="5">5 Stars</option>
          <option value="4">4 Stars</option>
          <option value="3">3 Stars</option>
          <option value="2">2 Stars</option>
          <option value="1">1 Star</option>
        </select>
      </section>

      <section className="space-y-3 rounded-2xl border border-border bg-card p-6 shadow-xs">
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-muted/30 px-6 py-14 text-center">
            <MessageSquare className="mb-3 h-10 w-10 text-muted-foreground" />
            <p className="text-sm text-muted-foreground">No matching reviews found.</p>
          </div>
        ) : (
          filtered.map((rev) => (
            <article
              key={String(rev._id || rev.id)}
              className="rounded-2xl border border-border bg-background p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-semibold text-foreground">
                    {rev.productTitle || "Digital Asset"}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    by {rev.reviewerName || "Verified Buyer"}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full bg-accent px-2.5 py-1 text-xs font-semibold text-foreground">
                  <Star className="h-3.5 w-3.5 fill-primary text-primary" />
                  {Number(rev.rating || 0).toFixed(1)}
                </span>
              </div>
              <p className="mt-2.5 text-sm text-foreground/90">{rev.comment}</p>
            </article>
          ))
        )}
      </section>
    </DashboardPageShell>
  );
}
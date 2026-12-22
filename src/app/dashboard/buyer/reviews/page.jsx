"use client";

import { useEffect, useState } from "react";
import { Star, Trash2 } from "lucide-react";
import { DashboardPageShell } from "@/components/layout/DashboardPageShell";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

function extractReviews(payload) {
  if (Array.isArray(payload?.reviews)) return payload.reviews;
  if (Array.isArray(payload?.data?.reviews)) return payload.data.reviews;
  if (Array.isArray(payload?.data)) return payload.data;
  return [];
}

export default function BuyerReviewsPage() {
  const [reviews, setReviews] = useState([]);
  const [productId, setProductId] = useState("");
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState("");
  const [error, setError] = useState("");

  async function loadReviews() {
    const res = await fetch(`${API_BASE}/api/reviews/mine`, {
      credentials: "include",
      cache: "no-store",
    });
    if (res.ok) {
      const data = await res.json();
      setReviews(extractReviews(data));
    }
  }

  useEffect(() => {
    loadReviews().catch(() => {});
  }, []);

  async function handleCreate(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const res = await fetch(`${API_BASE}/api/reviews`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          productId: productId.trim(),
          rating: Number(rating),
          comment: comment.trim(),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data?.message || "Could not submit review.");
        return;
      }
      setProductId("");
      setComment("");
      await loadReviews();
    } catch {
      setError("Network error while submitting review.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(id) {
    const key = String(id);
    setError("");
    setDeletingId(key);
    try {
      const res = await fetch(`${API_BASE}/api/reviews/${encodeURIComponent(key)}`, {
        method: "DELETE",
        credentials: "include",
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data?.message || "Could not delete review.");
        return;
      }
      setReviews((prev) => prev.filter((r) => String(r._id || r.id) !== key));
    } catch {
      setError("Network error while deleting review.");
    } finally {
      setDeletingId("");
    }
  }

  return (
    <DashboardPageShell
      allowedRoles={["buyer"]}
      loginNextPath="/dashboard/buyer/reviews"
      backHref="/dashboard/buyer"
    >
      <section className="rounded-3xl border border-border bg-card p-6 shadow-xs">
        <Badge variant="secondary" className="font-mono text-[11px] uppercase">
          Buyer Feedback
        </Badge>
        <h1 className="mt-2 text-2xl font-extrabold sm:text-3xl">My Reviews</h1>
      </section>

      {error && (
        <div className="rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {error}
        </div>
      )}

      <form
        onSubmit={handleCreate}
        className="grid gap-3 rounded-2xl border border-border bg-card p-6 shadow-xs sm:grid-cols-4"
      >
        <input
          required
          value={productId}
          onChange={(e) => setProductId(e.target.value)}
          placeholder="Purchased Product ID"
          className="rounded-xl border border-border bg-background px-3 py-2 text-sm"
        />
        <select
          value={rating}
          onChange={(e) => setRating(e.target.value)}
          className="rounded-xl border border-border bg-background px-3 py-2 text-sm"
        >
          {[5, 4, 3, 2, 1].map((n) => (
            <option key={n} value={n}>
              {n} Stars
            </option>
          ))}
        </select>
        <input
          required
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="Write your review..."
          className="rounded-xl border border-border bg-background px-3 py-2 text-sm"
        />
        <Button type="submit" disabled={submitting} className="h-10">
          {submitting ? "Submitting..." : "Submit Review"}
        </Button>
      </form>

      <section className="space-y-3 rounded-2xl border border-border bg-card p-6 shadow-xs">
        {reviews.length === 0 ? (
          <p className="text-sm text-muted-foreground">You have not submitted any reviews yet.</p>
        ) : (
          reviews.map((rev) => {
            const id = String(rev._id || rev.id);
            return (
              <div
                key={id}
                className="flex items-start justify-between gap-4 rounded-2xl border border-border p-4"
              >
                <div>
                  <p className="font-semibold">{rev.productTitle || rev.productId}</p>
                  <p className="mt-1 text-sm text-muted-foreground">{rev.comment}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1 rounded-full bg-accent px-2.5 py-1 text-xs font-semibold">
                    <Star className="h-3.5 w-3.5 fill-primary text-primary" />
                    {rev.rating}
                  </span>
                  <Button
                    variant="secondary"
                    disabled={deletingId === id}
                    onClick={() => handleDelete(id)}
                    className="h-8 px-2.5 text-xs text-destructive"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            );
          })
        )}
      </section>
    </DashboardPageShell>
  );
}
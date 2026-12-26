"use client";

import { useCallback, useEffect, useState } from "react";
import { Star, Trash2, Edit3 } from "lucide-react";
import { DashboardPageShell } from "@/components/layout/DashboardPageShell";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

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

function normalizePurchases(payload) {
  if (Array.isArray(payload?.purchases)) return payload.purchases;
  if (Array.isArray(payload?.orders)) return payload.orders;
  if (Array.isArray(payload?.data?.purchases)) return payload.data.purchases;
  if (Array.isArray(payload?.data)) return payload.data;
  return [];
}

export default function BuyerReviewsPage() {
  const [reviews, setReviews] = useState([]);
  const [purchases, setPurchases] = useState([]);
  const [productId, setProductId] = useState("");
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [editingId, setEditingId] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState("");
  const [error, setError] = useState("");

  const loadData = useCallback(async () => {
    const [revRes, purRes] = await Promise.all([
      fetch(`${API_BASE}/api/reviews/mine`, {
        credentials: "include",
        cache: "no-store",
      }),
      fetch(`${API_BASE}/api/buyer/purchases`, {
        credentials: "include",
        cache: "no-store",
      }).catch(() => null),
    ]);
    if (revRes.ok) {
      const data = await revRes.json();
      setReviews(extractReviews(data));
    }
    if (purRes?.ok) {
      const pData = await purRes.json();
      const bought = normalizePurchases(pData);
      setPurchases(bought);
      if (bought[0]?.productId) {
        setProductId((prev) => prev || String(bought[0].productId));
      }
    }
  }, []);

  useEffect(() => {
    loadData().catch(() => {});
  }, [loadData]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const targetProductId = productId.trim();
      if (!editingId && !targetProductId) {
        setError("Select a purchased product first.");
        return;
      }

      const url = editingId
        ? `${API_BASE}/api/reviews/${encodeURIComponent(editingId)}`
        : `${API_BASE}/api/reviews/${encodeURIComponent(targetProductId)}`;
      const method = editingId ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          rating: Number(rating),
          comment: comment.trim(),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data?.message || "Could not save review.");
        return;
      }
      setEditingId("");
      setComment("");
      setRating(5);
      await loadData();
    } catch {
      setError("Network error while saving review.");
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

  const uniquePurchased = Array.from(
    new Map(
      purchases
        .filter((p) => p?.productId)
        .map((p) => [String(p.productId), p.productTitle || "Purchased Asset"])
    ).entries()
  );

  return (
    <DashboardPageShell
      allowedRoles={["buyer", "seller", "admin"]}
      loginNextPath="/dashboard/buyer/reviews"
    >
      <div className="min-w-0 space-y-7">
        <section className="rounded-3xl border border-border bg-card p-6 shadow-xs sm:p-7">
          <Badge variant="secondary" className="font-mono text-[11px] uppercase">
            Buyer Feedback
          </Badge>
          <h1 className="mt-2.5 text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
            My Reviews
          </h1>
        </section>

        {error && (
          <div className="rounded-2xl border border-destructive/30 bg-destructive/10 px-4 py-3.5 text-sm text-destructive">
            {error}
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          className="grid gap-4 rounded-3xl border border-border bg-card p-6 shadow-xs sm:grid-cols-4 sm:p-7"
        >
          {!editingId ? (
            <select
              required
              value={productId}
              onChange={(e) => setProductId(e.target.value)}
              className="h-10 rounded-xl border border-border bg-background px-3.5 text-sm text-foreground"
            >
              <option value="">Select purchased product</option>
              {uniquePurchased.map(([pid, title]) => (
                <option key={pid} value={pid}>
                  {title}
                </option>
              ))}
            </select>
          ) : (
            <div className="flex h-10 items-center rounded-xl border border-border bg-muted px-3.5 text-xs font-medium text-muted-foreground">
              Editing review
            </div>
          )}

          <select
            value={rating}
            onChange={(e) => setRating(Number(e.target.value))}
            className="h-10 rounded-xl border border-border bg-background px-3.5 text-sm text-foreground"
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
            className="h-10 rounded-xl border border-border bg-background px-3.5 text-sm text-foreground"
          />

          <div className="flex gap-2">
            <Button type="submit" disabled={submitting} className="h-10 flex-1">
              {submitting ? "Saving..." : editingId ? "Update" : "Submit"}
            </Button>
            {editingId && (
              <Button
                type="button"
                variant="secondary"
                onClick={() => {
                  setEditingId("");
                  setComment("");
                }}
                className="h-10 px-3.5"
              >
                Cancel
              </Button>
            )}
          </div>
        </form>

        <section className="space-y-4 rounded-3xl border border-border bg-card p-6 shadow-xs sm:p-7">
          {reviews.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted-foreground">
              You have not submitted any reviews yet.
            </p>
          ) : (
            reviews.map((rev) => {
              const id = String(rev._id || rev.id);
              return (
                <div
                  key={id}
                  className="flex items-start justify-between gap-4 rounded-2xl border border-border bg-background p-5"
                >
                  <div className="min-w-0 space-y-1">
                    <p className="truncate font-semibold text-foreground">
                      {rev.productTitle || rev.productId}
                    </p>
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      {rev.comment}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full bg-accent px-2.5 py-1 text-xs font-semibold text-foreground">
                      <Star className="h-3.5 w-3.5 fill-primary text-primary" />
                      {rev.rating}
                    </span>
                    <Button
                      variant="secondary"
                      onClick={() => {
                        setEditingId(id);
                        setProductId(String(rev.productId || ""));
                        setRating(Number(rev.rating || 5));
                        setComment(rev.comment || "");
                      }}
                      className="h-8 px-2.5 text-xs"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                    </Button>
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
      </div>
    </DashboardPageShell>
  );
}
"use client";

import { useCallback, useEffect, useState } from "react";
import { Trash2 } from "lucide-react";
import { DashboardPageShell } from "@/components/layout/DashboardPageShell";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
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

function extractList(payload, key) {
  if (Array.isArray(payload?.[key])) return payload[key];
  if (Array.isArray(payload?.data?.[key])) return payload.data[key];
  if (Array.isArray(payload?.data)) return payload.data;
  return [];
}

function getReviewKey(r, fallbackIndex = 0) {
  return String(r?._id || r?.id || fallbackIndex);
}

export default function AdminReviewsPage() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadReviews = useCallback(async (showSpinner = false) => {
    if (showSpinner) setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/admin/reviews`, {
        credentials: "include",
        cache: "no-store",
      });
      const d = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(d?.message || "Failed to load reviews.");
      setReviews(extractList(d, "reviews"));
      setError("");
    } catch (e) {
      setError(e?.message || "Could not fetch reviews.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadReviews(true).catch(() => {});
  }, [loadReviews]);

  async function removeReview(id) {
    setError("");
    setNotice("");
    const input = window.prompt("Enter a moderation reason (required):");
    if (!input || !input.trim()) {
      setError("A moderation reason is required to remove a review.");
      return;
    }

    const key = String(id);
    setBusyId(key);
    try {
      const res = await fetch(
        `${API_BASE}/api/admin/reviews/${encodeURIComponent(key)}`,
        {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ reason: input.trim() }),
        }
      );
      const d = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(d?.message || "Failed to remove review.");

      setReviews((prev) => prev.filter((item) => getReviewKey(item) !== key));
      setNotice("Review removed.");
    } catch (e) {
      setError(e?.message || "Delete failed.");
    } finally {
      setBusyId("");
    }
  }

  return (
    <DashboardPageShell
      allowedRoles={["admin"]}
      loginNextPath="/dashboard/admin/reviews"
    >
      <div className="min-w-0 space-y-7">
        <section className="rounded-3xl border border-border bg-card p-6 shadow-xs sm:p-7">
          <Badge variant="secondary" className="font-mono text-[11px] uppercase">
            Moderation
          </Badge>
          <h1 className="mt-2.5 text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
            Review Management
          </h1>
          <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
            Inspect buyer ratings and remove abusive or policy-violating reviews with an audit reason.
          </p>
        </section>

        <section className="min-w-0 rounded-3xl border border-border bg-card p-6 shadow-xs sm:p-7">
          {error && (
            <p className="mb-5 rounded-2xl border border-destructive/30 bg-destructive/10 px-4 py-3.5 text-sm text-destructive">
              {error}
            </p>
          )}
          {notice && (
            <p className="mb-5 rounded-2xl border border-primary/30 bg-accent px-4 py-3.5 text-sm text-foreground">
              {notice}
            </p>
          )}

          {loading ? (
            <p className="py-10 text-center text-sm text-muted-foreground">
              Loading reviews...
            </p>
          ) : reviews.length === 0 ? (
            <p className="py-10 text-center text-sm text-muted-foreground">
              No reviews found.
            </p>
          ) : (
            <div className="w-full overflow-x-auto rounded-2xl border border-border/70">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/40">
                    <TableHead className="px-4 py-3.5">Reviewer</TableHead>
                    <TableHead className="px-4 py-3.5">Product</TableHead>
                    <TableHead className="px-4 py-3.5">Rating</TableHead>
                    <TableHead className="px-4 py-3.5">Comment</TableHead>
                    <TableHead className="px-4 py-3.5">Date</TableHead>
                    <TableHead className="px-4 py-3.5 text-right">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {reviews.map((r, i) => {
                    const id = getReviewKey(r, i);
                    const rating = Number(r.rating || 0);
                    const dateStr = r.createdAt
                      ? new Date(r.createdAt).toLocaleDateString()
                      : "-";
                    return (
                      <TableRow key={id} className="align-middle">
                        <TableCell className="px-4 py-4 text-foreground">
                          {r.reviewerName || r.author || "Buyer"}
                        </TableCell>
                        <TableCell className="px-4 py-4 font-semibold text-foreground">
                          {r.productTitle || r.productId || "—"}
                        </TableCell>
                        <TableCell className="px-4 py-4">
                          <Badge variant={rating >= 4 ? "default" : rating <= 2 ? "destructive" : "secondary"}>
                            {rating}★
                          </Badge>
                        </TableCell>
                        <TableCell className="max-w-xs truncate px-4 py-4 text-muted-foreground">
                          {r.comment || "—"}
                        </TableCell>
                        <TableCell className="px-4 py-4 text-xs text-muted-foreground">
                          {dateStr}
                        </TableCell>
                        <TableCell className="whitespace-nowrap px-4 py-4 text-right">
                          <Button
                            variant="secondary"
                            disabled={busyId === id}
                            onClick={() => removeReview(id)}
                            className="h-8 px-2.5 text-xs text-destructive"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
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
    </DashboardPageShell>
  );
}
"use client";

import { useEffect, useState } from "react";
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

export default function AdminReviewsPage() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function loadReviews() {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/admin/reviews`, {
        credentials: "include",
        cache: "no-store",
      });
      if (!res.ok) throw new Error("Failed to load reviews.");
      const d = await res.json();
      setReviews(extractList(d, "reviews"));
      setError("");
    } catch (e) {
      setError(e?.message || "Could not fetch reviews.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadReviews().catch(() => {});
  }, []);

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
      setNotice("Review removed.");
      await loadReviews();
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
      <section className="rounded-3xl border border-border bg-card p-6 shadow-xs">
        <Badge variant="secondary" className="font-mono text-[11px] uppercase">
          Moderation
        </Badge>
        <h1 className="mt-2 text-2xl font-extrabold sm:text-3xl">Review Management</h1>
      </section>

      <section className="rounded-2xl border border-border bg-card p-6 shadow-xs">
        {error && (
          <p className="mb-4 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
            {error}
          </p>
        )}
        {notice && (
          <p className="mb-4 rounded-xl border border-primary/30 bg-accent px-4 py-3 text-sm text-foreground">
            {notice}
          </p>
        )}

        {loading ? (
          <p className="py-8 text-center text-sm text-muted-foreground">Loading reviews...</p>
        ) : reviews.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted-foreground">No reviews found.</p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Reviewer</TableHead>
                <TableHead>Product</TableHead>
                <TableHead>Rating</TableHead>
                <TableHead>Comment</TableHead>
                <TableHead>Date</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {reviews.map((r, i) => {
                const id = String(r._id || r.id || i);
                const dateStr = r.createdAt
                  ? new Date(r.createdAt).toLocaleDateString()
                  : "-";
                return (
                  <TableRow key={id}>
                    <TableCell>{r.reviewerName || r.author || "Buyer"}</TableCell>
                    <TableCell className="font-semibold">
                      {r.productTitle || r.productId || "—"}
                    </TableCell>
                    <TableCell>{Number(r.rating || 0)}★</TableCell>
                    <TableCell className="max-w-xs truncate">{r.comment}</TableCell>
                    <TableCell className="text-xs text-muted-foreground">{dateStr}</TableCell>
                    <TableCell className="text-right">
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
        )}
      </section>
    </DashboardPageShell>
  );
}
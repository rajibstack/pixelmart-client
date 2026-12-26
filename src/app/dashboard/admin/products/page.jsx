"use client";

import { useCallback, useEffect, useState } from "react";
import { Archive, Eye, Trash2, X } from "lucide-react";
import { DashboardPageShell } from "@/components/layout/DashboardPageShell";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { useModalDismiss } from "@/hooks/useModalDismiss";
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

function normalizeStatus(status) {
  const raw = String(status || "Pending").trim().toLowerCase();
  if (raw === "approved") return "Approved";
  if (raw === "rejected") return "Rejected";
  if (raw === "archived") return "Archived";
  return "Pending";
}

export default function AdminProductsPage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState("");
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [viewItem, setViewItem] = useState(null);

  useModalDismiss(Boolean(viewItem), () => setViewItem(null));

  const loadProducts = useCallback(async (showSpinner = false) => {
    if (showSpinner) setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/admin/products`, {
        credentials: "include",
        cache: "no-store",
      });
      const d = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(d?.message || "Failed to load products.");
      setProducts(extractList(d, "products"));
      setError("");
    } catch (e) {
      setError(e?.message || "Could not fetch products.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProducts(true).catch(() => {});
  }, [loadProducts]);

  async function setStatus(id, status) {
    setError("");
    setNotice("");
    let rejectionReason = "";

    if (status === "Rejected") {
      const input = window.prompt("Enter a rejection reason (required):");
      if (!input || !input.trim()) {
        setError("A rejection reason is required to reject a product.");
        return;
      }
      rejectionReason = input.trim();
    }

    setBusyId(String(id));
    try {
      const res = await fetch(
        `${API_BASE}/api/admin/products/${encodeURIComponent(id)}/status`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ status, rejectionReason }),
        }
      );
      const d = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(d?.message || "Failed to update status.");

      const nextStatus = normalizeStatus(d?.status || d?.product?.status || status);
      const updatedDoc = d?.product || d?.data || null;

      setProducts((prev) =>
        prev.map((item) =>
          String(item._id || item.id) === String(id)
            ? { ...item, ...(updatedDoc || {}), status: nextStatus }
            : item
        )
      );
      setNotice(`Product marked as ${nextStatus}.`);
    } catch (e) {
      setError(e?.message || "Action failed.");
    } finally {
      setBusyId("");
    }
  }

  async function handleDelete(id) {
    setError("");
    setNotice("");
    setBusyId(String(id));
    try {
      const res = await fetch(
        `${API_BASE}/api/admin/products/${encodeURIComponent(id)}`,
        { method: "DELETE", credentials: "include" }
      );
      const d = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(d?.message || "Failed to delete product.");
      setProducts((prev) => prev.filter((item) => String(item._id || item.id) !== String(id)));
      setNotice("Product deleted.");
    } catch (e) {
      setError(e?.message || "Delete failed.");
    } finally {
      setBusyId("");
    }
  }

  return (
    <DashboardPageShell
      allowedRoles={["admin"]}
      loginNextPath="/dashboard/admin/products"
    >
      <div className="min-w-0 space-y-6 overflow-x-hidden">
        <section className="rounded-3xl border border-border bg-card p-6 shadow-xs">
          <Badge variant="secondary" className="font-mono text-[11px] uppercase">
            Moderation
          </Badge>
          <h1 className="mt-2 text-2xl font-extrabold sm:text-3xl">Product Management</h1>
        </section>

        <section className="min-w-0 rounded-2xl border border-border bg-card p-6 shadow-xs">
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
            <p className="py-8 text-center text-sm text-muted-foreground">Loading products...</p>
          ) : products.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">No products found.</p>
          ) : (
            <div className="w-full overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Product</TableHead>
                    <TableHead>Seller</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Price</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Submitted</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {products.map((p, i) => {
                    const id = String(p._id || p.id || i);
                    const status = normalizeStatus(p.status ?? p.moderationStatus);
                    const submitted = p.createdAt
                      ? new Date(p.createdAt).toLocaleDateString()
                      : "-";
                    return (
                      <TableRow key={id}>
                        <TableCell className="font-semibold">{p.title}</TableCell>
                        <TableCell className="text-xs text-muted-foreground">
                          {p.sellerName || p.sellerEmail || p.sellerId || "—"}
                        </TableCell>
                        <TableCell>{p.category || "—"}</TableCell>
                        <TableCell>
                          ${Number(p.discountPrice ?? p.price ?? 0).toFixed(2)}
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant={
                              status === "Approved"
                                ? "default"
                                : status === "Rejected"
                                  ? "destructive"
                                  : "secondary"
                            }
                          >
                            {status}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-xs text-muted-foreground">{submitted}</TableCell>
                        <TableCell className="whitespace-nowrap text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <Button
                              variant="secondary"
                              onClick={() => setViewItem(p)}
                              className="h-8 px-2 text-xs"
                            >
                              <Eye className="h-3.5 w-3.5" />
                            </Button>
                            <Button
                              disabled={busyId === id || status === "Approved"}
                              onClick={() => setStatus(id, "Approved")}
                              className="h-8 text-xs"
                            >
                              {status === "Approved" ? "Approved" : "Approve"}
                            </Button>
                            <Button
                              variant="secondary"
                              disabled={busyId === id || status === "Rejected"}
                              onClick={() => setStatus(id, "Rejected")}
                              className="h-8 text-xs text-destructive"
                            >
                              Reject
                            </Button>
                            <Button
                              variant="secondary"
                              disabled={busyId === id || status === "Archived"}
                              onClick={() => setStatus(id, "Archived")}
                              className="h-8 px-2 text-xs"
                              title="Archive"
                            >
                              <Archive className="h-3.5 w-3.5" />
                            </Button>
                            <Button
                              variant="destructive"
                              disabled={busyId === id}
                              onClick={() => handleDelete(id)}
                              className="h-8 px-2 text-xs"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                          </div>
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

      {viewItem && (
        <div
          onClick={() => setViewItem(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-2xl border border-border bg-card p-6 shadow-lg"
          >
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-lg font-bold">{viewItem.title}</h2>
                <p className="text-xs text-muted-foreground">{viewItem.category}</p>
              </div>
              <button
                type="button"
                onClick={() => setViewItem(null)}
                className="rounded-lg p-1 hover:bg-muted"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-3 text-sm text-muted-foreground">
              {viewItem.description || viewItem.shortDescription || "No description."}
            </p>
            {(viewItem.rejectionReason || viewItem.adminNote) && (
              <p className="mt-3 text-xs text-destructive">
                Rejection reason: {viewItem.rejectionReason || viewItem.adminNote}
              </p>
            )}
          </div>
        </div>
      )}
    </DashboardPageShell>
  );
}
"use client";

import { useEffect, useState } from "react";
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

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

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
  return "Pending";
}

export default function AdminProductsPage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState("");
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  async function loadProducts() {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/admin/products`, {
        credentials: "include",
        cache: "no-store",
      });
      if (!res.ok) throw new Error("Failed to load products.");
      const d = await res.json();
      setProducts(extractList(d, "products"));
      setError("");
    } catch (e) {
      setError(e?.message || "Could not fetch products.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadProducts().catch(() => {});
  }, []);

  async function setStatus(id, status) {
    setError("");
    setNotice("");
    const rejectionReason =
      status === "Rejected"
        ? window.prompt("Rejection reason:") || "Quality standards not met"
        : undefined;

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
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        throw new Error(d?.message || "Failed to update status.");
      }
      setNotice(`Product marked as ${status}.`);
      await loadProducts();
    } catch (e) {
      setError(e?.message || "Action failed.");
    } finally {
      setBusyId("");
    }
  }

  return (
    <DashboardPageShell
      allowedRoles={["admin"]}
      loginNextPath="/dashboard/admin/products"
      backHref="/dashboard/admin"
    >
      <section className="rounded-3xl border border-border bg-card p-6 shadow-xs">
        <Badge variant="secondary" className="font-mono text-[11px] uppercase">
          Moderation
        </Badge>
        <h1 className="mt-2 text-2xl font-extrabold sm:text-3xl">Product Management</h1>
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
          <p className="py-8 text-center text-sm text-muted-foreground">Loading products...</p>
        ) : products.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted-foreground">No products found.</p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Product</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {products.map((p, i) => {
                const id = String(p._id || p.id || i);
                const status = normalizeStatus(p.status ?? p.moderationStatus);
                return (
                  <TableRow key={id}>
                    <TableCell className="font-semibold">{p.title}</TableCell>
                    <TableCell>{p.category || "—"}</TableCell>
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
                    <TableCell className="space-x-2 text-right">
                      <Button
                        disabled={busyId === id || status === "Approved"}
                        onClick={() => setStatus(id, "Approved")}
                        className="h-8 text-xs"
                      >
                        Approve
                      </Button>
                      <Button
                        variant="secondary"
                        disabled={busyId === id || status === "Rejected"}
                        onClick={() => setStatus(id, "Rejected")}
                        className="h-8 text-xs text-destructive"
                      >
                        Reject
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
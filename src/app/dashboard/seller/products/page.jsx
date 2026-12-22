"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Plus, Package, Trash2, AlertCircle, CheckCircle2 } from "lucide-react";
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

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

function extractProducts(payload) {
  if (Array.isArray(payload?.products)) return payload.products;
  if (Array.isArray(payload?.data?.products)) return payload.data.products;
  if (Array.isArray(payload?.data)) return payload.data;
  return [];
}

export default function SellerProductsPage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    let active = true;

    async function loadProducts() {
      try {
        const res = await fetch(`${API_BASE}/api/seller/products`, {
          credentials: "include",
          cache: "no-store",
        });
        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          throw new Error(err?.message || "Failed to load your products.");
        }

        const data = await res.json();
        if (active) {
          setProducts(extractProducts(data));
        }
      } catch (err) {
        if (active) {
          setError(err?.message || "Could not fetch seller products.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadProducts();
    return () => {
      active = false;
    };
  }, []);

  async function handleDelete(productId) {
    const key = String(productId);
    setError("");
    setNotice("");
    setBusyId(key);
    try {
      const res = await fetch(
        `${API_BASE}/api/seller/products/${encodeURIComponent(key)}`,
        {
          method: "DELETE",
          credentials: "include",
        }
      );
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err?.message || "Could not delete product.");
      }
      setProducts((prev) => prev.filter((item) => String(item._id || item.id) !== key));
      setNotice("Product removed.");
    } catch (err) {
      setError(err?.message || "Delete failed.");
    } finally {
      setBusyId("");
    }
  }

  return (
    <DashboardPageShell
      allowedRoles={["seller"]}
      loginNextPath="/dashboard/seller/products"
      backHref="/dashboard/seller"
      backLabel="Overview"
      loadingText="Loading your listings..."
    >
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-border bg-card p-6 shadow-xs">
        <div>
          <Badge variant="secondary" className="font-mono text-[11px] uppercase">
            Seller Inventory
          </Badge>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
            My Products
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Track approval status, pricing, and sales for all submitted assets.
          </p>
        </div>
        <Link href="/dashboard/seller/products/add">
          <Button className="h-10 px-4 text-xs">
            <Plus className="h-4 w-4" />
            Add Product
          </Button>
        </Link>
      </section>

      {error && (
        <div
          role="alert"
          className="flex items-center gap-2.5 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
        >
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {notice && (
        <div
          role="status"
          className="flex items-center gap-2.5 rounded-xl border border-primary/30 bg-accent px-4 py-3 text-sm text-foreground"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 text-primary" />
          <span>{notice}</span>
        </div>
      )}

      <section className="rounded-2xl border border-border bg-card p-6 shadow-xs">
        {loading ? (
          <p className="py-10 text-center text-sm text-muted-foreground">
            Loading products...
          </p>
        ) : products.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-muted/30 px-6 py-14 text-center">
            <Package className="mb-3 h-10 w-10 text-muted-foreground" />
            <h2 className="text-lg font-bold text-foreground">No products listed yet</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Submit your first digital asset for admin review.
            </p>
            <Link href="/dashboard/seller/products/add" className="mt-5">
              <Button className="h-10 px-5">
                <Plus className="h-4 w-4" />
                Add First Product
              </Button>
            </Link>
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Product</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Price</TableHead>
                <TableHead>Sales</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {products.map((item) => {
                const id = String(item._id || item.id);
                return (
                  <TableRow key={id}>
                    <TableCell>
                      <div className="font-semibold text-foreground">{item.title}</div>
                      <div className="text-xs text-muted-foreground">
                        {item.fileType} · {item.fileSizeMb || 0} MB
                      </div>
                    </TableCell>
                    <TableCell className="text-muted-foreground">{item.category}</TableCell>
                    <TableCell className="font-medium text-foreground">
                      ${item.discountPrice ?? item.price}
                    </TableCell>
                    <TableCell className="text-foreground">{item.totalSales ?? 0}</TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          item.status === "Approved"
                            ? "default"
                            : item.status === "Rejected"
                              ? "destructive"
                              : "secondary"
                        }
                      >
                        {item.status || "Pending"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="destructive"
                        disabled={busyId === id}
                        onClick={() => handleDelete(id)}
                        className="h-8 px-2.5 text-xs"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Delete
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
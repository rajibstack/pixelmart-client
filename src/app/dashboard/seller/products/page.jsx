"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Plus,
  Package,
  Trash2,
  Pencil,
  Eye,
  X,
  AlertCircle,
  CheckCircle2,
  Archive,
} from "lucide-react";
import { DashboardPageShell } from "@/components/layout/DashboardPageShell";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Input } from "@/components/ui/Input";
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

  const [detailProduct, setDetailProduct] = useState(null);
  const [editingProduct, setEditingProduct] = useState(null);
  const [editForm, setEditForm] = useState({
    title: "",
    category: "",
    shortDescription: "",
    description: "",
    price: "",
    discountPrice: "",
    tags: "",
    fileStorageKey: "",
  });

  async function loadProducts() {
    const res = await fetch(`${API_BASE}/api/seller/products`, {
      credentials: "include",
      cache: "no-store",
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err?.message || "Failed to load your products.");
    }
    const data = await res.json();
    setProducts(extractProducts(data));
  }

  useEffect(() => {
    let active = true;
    loadProducts()
      .catch((err) => {
        if (active) setError(err?.message || "Could not fetch seller products.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  function openEdit(item) {
    setEditingProduct(item);
    setEditForm({
      title: item.title || "",
      category: item.category || "",
      shortDescription: item.shortDescription || "",
      description: item.description || "",
      price: String(item.price ?? ""),
      discountPrice: item.discountPrice != null ? String(item.discountPrice) : "",
      tags: Array.isArray(item.tags) ? item.tags.join(", ") : item.tags || "",
      fileStorageKey: item.fileStorageKey || "",
    });
  }

  async function handleUpdate(e) {
    e.preventDefault();
    if (!editingProduct) return;
    const id = String(editingProduct._id || editingProduct.id);
    setBusyId(id);
    setError("");
    setNotice("");

    try {
      const res = await fetch(`${API_BASE}/api/seller/products/${encodeURIComponent(id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          title: editForm.title.trim(),
          category: editForm.category.trim(),
          shortDescription: editForm.shortDescription.trim(),
          description: editForm.description.trim(),
          price: Number(editForm.price),
          discountPrice: editForm.discountPrice ? Number(editForm.discountPrice) : null,
          tags: editForm.tags
            .split(",")
            .map((t) => t.trim())
            .filter(Boolean),
          fileStorageKey: editForm.fileStorageKey.trim(),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.message || "Could not update product.");

      await loadProducts();
      setEditingProduct(null);
      setNotice("Product updated. Status may be reset to Pending for re-approval.");
    } catch (err) {
      setError(err?.message || "Update failed.");
    } finally {
      setBusyId("");
    }
  }

  async function handleArchive(productId) {
    const key = String(productId);
    setBusyId(key);
    setError("");
    setNotice("");
    try {
      const res = await fetch(
        `${API_BASE}/api/seller/products/${encodeURIComponent(key)}/archive`,
        { method: "PATCH", credentials: "include" }
      );
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err?.message || "Could not archive product.");
      }
      await loadProducts();
      setNotice("Product archived.");
    } catch (err) {
      setError(err?.message || "Archive failed.");
    } finally {
      setBusyId("");
    }
  }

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
            Track approval status, rejection feedback, ratings, and sales for your assets.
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
                <TableHead>Rating</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Created</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {products.map((item) => {
                const id = String(item._id || item.id);
                const ratingVal = Number(item.rating ?? item.averageRating ?? 0);
                const createdStr = item.createdAt
                  ? new Date(item.createdAt).toLocaleDateString()
                  : "-";
                const rejectionReason =
                  item.rejectionReason || item.adminNote || item.reviewNote || "";

                return (
                  <TableRow key={id}>
                    <TableCell>
                      <div className="font-semibold text-foreground">{item.title}</div>
                      <div className="text-xs text-muted-foreground">
                        {item.fileType} · {item.fileSizeMb || 0} MB
                      </div>
                      {item.status === "Rejected" && rejectionReason && (
                        <p className="mt-1 text-xs text-destructive">
                          Reason: {rejectionReason}
                        </p>
                      )}
                    </TableCell>
                    <TableCell className="text-muted-foreground">{item.category}</TableCell>
                    <TableCell className="font-medium text-foreground">
                      ${Number(item.discountPrice ?? item.price ?? 0).toFixed(2)}
                    </TableCell>
                    <TableCell className="text-foreground">
                      {item.totalSales ?? item.salesCount ?? 0}
                    </TableCell>
                    <TableCell className="text-foreground">
                      {ratingVal > 0 ? ratingVal.toFixed(1) : "—"}
                    </TableCell>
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
                    <TableCell className="text-xs text-muted-foreground">{createdStr}</TableCell>
                    <TableCell className="text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <Button
                          variant="secondary"
                          onClick={() => setDetailProduct(item)}
                          className="h-8 px-2.5 text-xs"
                        >
                          <Eye className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          variant="secondary"
                          onClick={() => openEdit(item)}
                          className="h-8 px-2.5 text-xs"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          variant="secondary"
                          disabled={busyId === id}
                          onClick={() => handleArchive(id)}
                          className="h-8 px-2.5 text-xs"
                          title="Archive"
                        >
                          <Archive className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          variant="destructive"
                          disabled={busyId === id}
                          onClick={() => handleDelete(id)}
                          className="h-8 px-2.5 text-xs"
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
        )}
      </section>

      {detailProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg rounded-2xl border border-border bg-card p-6 shadow-lg">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold text-foreground">{detailProduct.title}</h2>
                <p className="text-xs text-muted-foreground">{detailProduct.category}</p>
              </div>
              <button
                type="button"
                onClick={() => setDetailProduct(null)}
                className="rounded-lg p-1 hover:bg-muted"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-4 text-sm text-muted-foreground">
              {detailProduct.description || detailProduct.shortDescription}
            </p>
            <div className="mt-4 space-y-1 text-xs font-mono text-foreground">
              <p>Status: {detailProduct.status || "Pending"}</p>
              <p>Storage Key: {detailProduct.fileStorageKey || "N/A"}</p>
              {(detailProduct.rejectionReason || detailProduct.adminNote) && (
                <p className="text-destructive">
                  Rejection Reason: {detailProduct.rejectionReason || detailProduct.adminNote}
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {editingProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <form
            onSubmit={handleUpdate}
            className="w-full max-w-xl space-y-4 rounded-2xl border border-border bg-card p-6 shadow-lg"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-foreground">Update Product</h2>
              <button
                type="button"
                onClick={() => setEditingProduct(null)}
                className="rounded-lg p-1 hover:bg-muted"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <Input
                required
                value={editForm.title}
                onChange={(e) => setEditForm((f) => ({ ...f, title: e.target.value }))}
                placeholder="Product Name"
              />
              <Input
                required
                value={editForm.category}
                onChange={(e) => setEditForm((f) => ({ ...f, category: e.target.value }))}
                placeholder="Category"
              />
              <Input
                type="number"
                step="0.01"
                required
                value={editForm.price}
                onChange={(e) => setEditForm((f) => ({ ...f, price: e.target.value }))}
                placeholder="Regular Price"
              />
              <Input
                type="number"
                step="0.01"
                value={editForm.discountPrice}
                onChange={(e) => setEditForm((f) => ({ ...f, discountPrice: e.target.value }))}
                placeholder="Discount Price"
              />
            </div>
            <Input
              required
              value={editForm.shortDescription}
              onChange={(e) => setEditForm((f) => ({ ...f, shortDescription: e.target.value }))}
              placeholder="Short Description"
            />
            <textarea
              rows={3}
              required
              value={editForm.description}
              onChange={(e) => setEditForm((f) => ({ ...f, description: e.target.value }))}
              className="w-full rounded-[var(--radius)] border border-border bg-background p-3 text-sm"
            />
            <Input
              value={editForm.fileStorageKey}
              onChange={(e) => setEditForm((f) => ({ ...f, fileStorageKey: e.target.value }))}
              placeholder="Private Storage Key"
            />
            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="secondary"
                onClick={() => setEditingProduct(null)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={busyId === String(editingProduct._id || editingProduct.id)}>
                Save Changes
              </Button>
            </div>
          </form>
        </div>
      )}
    </DashboardPageShell>
  );
}
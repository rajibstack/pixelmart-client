"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Plus,
  Package,
  Trash2,
  Pencil,
  Eye,
  AlertCircle,
  CheckCircle2,
  Archive,
} from "lucide-react";
import { DashboardPageShell } from "@/components/layout/DashboardPageShell";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { ProductEditModal } from "@/components/seller/ProductEditModal";
import { ProductDetailModal } from "@/components/seller/ProductDetailModal";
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
    version: "",
    releaseNote: "",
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
    setError("");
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
      version: item.currentVersion || "1.0.0",
      releaseNote: "",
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
      const releaseNote = editForm.releaseNote.trim();
      const version = editForm.version.trim();
      const storageKeyChanged =
        editForm.fileStorageKey.trim() !== String(editingProduct.fileStorageKey || "");
      const isMeaningfulUpdate = Boolean(releaseNote || storageKeyChanged);

      const payload = {
        title: editForm.title.trim(),
        category: editForm.category.trim(),
        shortDescription: editForm.shortDescription.trim(),
        description: editForm.description.trim(),
        price: Number(editForm.price),
        discountPrice:
          editForm.discountPrice !== "" ? Number(editForm.discountPrice) : null,
        tags: editForm.tags
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean),
        fileStorageKey: editForm.fileStorageKey.trim(),
        ...(isMeaningfulUpdate
          ? {
              isMeaningfulUpdate: true,
              ...(version ? { version } : {}),
              ...(releaseNote ? { releaseNote } : {}),
            }
          : {}),
      };

      const res = await fetch(
        `${API_BASE}/api/seller/products/${encodeURIComponent(id)}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify(payload),
        }
      );
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.message || `Update failed (${res.status}).`);

      await loadProducts();
      setEditingProduct(null);
      const notified = Number(data?.notifiedBuyers || 0);
      setNotice(
        notified > 0
          ? `Product updated and ${notified} buyer(s) notified.`
          : "Product updated. Status may be reset to Pending for re-approval."
      );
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
    setBusyId(key);
    setError("");
    setNotice("");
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
      setProducts((prev) =>
        prev.filter((item) => String(item._id || item.id) !== key)
      );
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
      <div className="min-w-0 space-y-7">
        <section className="flex flex-wrap items-center justify-between gap-5 rounded-3xl border border-border bg-card p-6 shadow-xs sm:p-7">
          <div className="min-w-0 space-y-1.5">
            <Badge variant="secondary" className="font-mono text-[11px] uppercase">
              Seller Inventory
            </Badge>
            <h1 className="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
              My Products
            </h1>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Track approval status, rejection feedback, ratings, and sales for your assets.
            </p>
          </div>
          <Link href="/dashboard/seller/products/add" className="shrink-0">
            <Button className="h-10 px-4 text-xs">
              <Plus className="h-4 w-4" />
              Add Product
            </Button>
          </Link>
        </section>

        {error && (
          <div
            role="alert"
            className="flex items-center gap-2.5 rounded-2xl border border-destructive/30 bg-destructive/10 px-4 py-3.5 text-sm text-destructive"
          >
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {notice && (
          <div
            role="status"
            className="flex items-center gap-2.5 rounded-2xl border border-primary/30 bg-accent px-4 py-3.5 text-sm text-foreground"
          >
            <CheckCircle2 className="h-4 w-4 shrink-0 text-primary" />
            <span>{notice}</span>
          </div>
        )}

        <section className="min-w-0 rounded-3xl border border-border bg-card p-6 shadow-xs sm:p-7">
          {loading ? (
            <p className="py-10 text-center text-sm text-muted-foreground">
              Loading products...
            </p>
          ) : products.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-muted/30 px-6 py-14 text-center">
              <Package className="mb-3 h-10 w-10 text-muted-foreground" />
              <h2 className="text-lg font-bold text-foreground">No products listed yet</h2>
              <p className="mt-1.5 text-sm text-muted-foreground">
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
            <div className="w-full overflow-x-auto rounded-2xl border border-border/70">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/40">
                    <TableHead className="px-4 py-3.5">Product</TableHead>
                    <TableHead className="px-4 py-3.5">Category</TableHead>
                    <TableHead className="px-4 py-3.5">Price</TableHead>
                    <TableHead className="px-4 py-3.5">Sales</TableHead>
                    <TableHead className="px-4 py-3.5">Rating</TableHead>
                    <TableHead className="px-4 py-3.5">Status</TableHead>
                    <TableHead className="px-4 py-3.5">Created</TableHead>
                    <TableHead className="px-4 py-3.5 text-right">Actions</TableHead>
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
                      <TableRow key={id} className="align-middle">
                        <TableCell className="space-y-1 px-4 py-4">
                          <div className="font-semibold text-foreground">{item.title}</div>
                          <div className="text-xs text-muted-foreground">
                            {item.fileType} · {item.fileSizeMb || 0} MB · v
                            {item.currentVersion || "1.0.0"}
                          </div>
                          {item.status === "Rejected" && rejectionReason && (
                            <p className="text-xs text-destructive">
                              Reason: {rejectionReason}
                            </p>
                          )}
                        </TableCell>
                        <TableCell className="px-4 py-4 text-muted-foreground">
                          {item.category}
                        </TableCell>
                        <TableCell className="px-4 py-4 font-medium text-foreground">
                          ${Number(item.discountPrice ?? item.price ?? 0).toFixed(2)}
                        </TableCell>
                        <TableCell className="px-4 py-4 text-foreground">
                          {item.totalSales ?? item.salesCount ?? 0}
                        </TableCell>
                        <TableCell className="px-4 py-4 text-foreground">
                          {ratingVal > 0 ? ratingVal.toFixed(1) : "—"}
                        </TableCell>
                        <TableCell className="px-4 py-4">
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
                        <TableCell className="px-4 py-4 text-xs text-muted-foreground">
                          {createdStr}
                        </TableCell>
                        <TableCell className="whitespace-nowrap px-4 py-4 text-right">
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
            </div>
          )}
        </section>
      </div>

      <ProductDetailModal
        product={detailProduct}
        onClose={() => setDetailProduct(null)}
      />

      <ProductEditModal
        product={editingProduct}
        form={editForm}
        setForm={setEditForm}
        busy={busyId === String(editingProduct?._id || editingProduct?.id || "")}
        onClose={() => setEditingProduct(null)}
        onSubmit={handleUpdate}
      />
    </DashboardPageShell>
  );
}
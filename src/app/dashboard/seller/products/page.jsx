"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Plus,
  Package,
  Trash2,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";
import { Logo } from "@/components/layout/Logo";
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
import { authClient } from "@/lib/auth-client";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export default function SellerProductsPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [products, setProducts] = useState([]);
  const [busyId, setBusyId] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    let active = true;

    async function loadProducts() {
      try {
        const session = await authClient.getSession();
        if (!active) return;

        const currentUser = session?.data?.user || null;
        if (!currentUser) {
          router.replace("/login?next=/dashboard/seller/products");
          return;
        }

        if (currentUser.role === "admin") {
          router.replace("/dashboard/admin");
          return;
        }

        if (currentUser.role !== "seller") {
          router.replace("/become-a-seller");
          return;
        }

        const res = await fetch(`${API_BASE}/api/seller/products`, {
          credentials: "include",
        });
        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          throw new Error(err?.message || "Failed to load your products.");
        }

        const data = await res.json();
        if (active) {
          setProducts(Array.isArray(data?.products) ? data.products : []);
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
  }, [router]);

  async function handleDelete(productId) {
    setError("");
    setNotice("");
    setBusyId(productId);
    try {
      const res = await fetch(`${API_BASE}/api/seller/products/${productId}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err?.message || "Could not delete product.");
      }
      setProducts((prev) => prev.filter((item) => (item._id || item.id) !== productId));
      setNotice("Product removed.");
    } catch (err) {
      setError(err?.message || "Delete failed.");
    } finally {
      setBusyId("");
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-muted/30 text-sm text-muted-foreground">
        Loading your listings...
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-muted/30 text-foreground">
      <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Logo />
          <div className="flex items-center gap-2">
            <Link href="/dashboard/seller">
              <Button variant="secondary" className="h-9 px-3.5 text-xs">
                <ArrowLeft className="h-4 w-4" />
                Overview
              </Button>
            </Link>
            <Link href="/dashboard/seller/products/add">
              <Button className="h-9 px-3.5 text-xs">
                <Plus className="h-4 w-4" />
                Add Product
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6 px-4 py-8 sm:px-6 lg:px-8">
        <section className="rounded-3xl border border-border bg-card p-6 shadow-xs">
          <Badge variant="secondary" className="font-mono text-[11px] uppercase">
            Seller Inventory
          </Badge>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
            My Products
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Track approval status, pricing, and sales for all submitted assets.
          </p>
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
          {products.length === 0 ? (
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
                  const id = item._id || item.id;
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
      </main>
    </div>
  );
}
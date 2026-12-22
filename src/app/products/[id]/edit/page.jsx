"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Save, AlertCircle, CheckCircle2 } from "lucide-react";
import { DashboardPageShell } from "@/components/layout/DashboardPageShell";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const categories = [
  "UI Kits",
  "Templates",
  "Source Code",
  "Graphics",
  "Icons",
  "E-Books",
  "Presentation Templates",
];

export default function EditSellerProductPage() {
  const params = useParams();
  const router = useRouter();
  const productId = String(params?.id || "");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("UI Kits");
  const [shortDescription, setShortDescription] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [discountPrice, setDiscountPrice] = useState("");
  const [tags, setTags] = useState("");

  useEffect(() => {
    let active = true;
    if (!productId) return;

    async function loadProduct() {
      try {
        const res = await fetch(`${API_BASE}/api/seller/products`, {
          credentials: "include",
          cache: "no-store",
        });
        if (!res.ok) throw new Error("Failed to load products.");
        const data = await res.json();
        const list = Array.isArray(data?.products) ? data.products : [];
        const found = list.find((p) => String(p._id || p.id) === productId);
        if (!found) {
          if (active) setError("Product not found in your inventory.");
          return;
        }
        if (active) {
          setTitle(found.title || "");
          setCategory(found.category || "UI Kits");
          setShortDescription(found.shortDescription || "");
          setDescription(found.description || "");
          setPrice(found.price != null ? String(found.price) : "");
          setDiscountPrice(found.discountPrice != null ? String(found.discountPrice) : "");
          setTags(Array.isArray(found.tags) ? found.tags.join(", ") : "");
        }
      } catch (err) {
        if (active) setError(err?.message || "Could not load product.");
      } finally {
        if (active) setLoading(false);
      }
    }

    loadProduct();
    return () => {
      active = false;
    };
  }, [productId]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setNotice("");
    setSaving(true);
    try {
      const res = await fetch(
        `${API_BASE}/api/seller/products/${encodeURIComponent(productId)}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({
            title: title.trim(),
            category,
            shortDescription: shortDescription.trim(),
            description: description.trim(),
            price: Number(price),
            discountPrice: discountPrice ? Number(discountPrice) : null,
            tags: tags
              .split(",")
              .map((t) => t.trim())
              .filter(Boolean),
          }),
        }
      );
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data?.message || "Could not update product.");
        return;
      }
      setNotice("Product updated.");
      router.replace("/dashboard/seller/products");
    } catch {
      setError("Network error while updating product.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <DashboardPageShell
      allowedRoles={["seller"]}
      loginNextPath={`/dashboard/seller/products/${productId}/edit`}
      backHref="/dashboard/seller/products"
      backLabel="Back to Products"
    >
      <section className="mx-auto w-full max-w-4xl rounded-3xl border border-border bg-card p-6 shadow-xs sm:p-8">
        <Badge variant="secondary" className="font-mono text-[11px] uppercase">
          Inventory
        </Badge>
        <h1 className="mt-2 text-2xl font-extrabold sm:text-3xl">Edit Product</h1>

        {error && (
          <div className="mt-4 flex items-center gap-2 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {notice && (
          <div className="mt-4 flex items-center gap-2 rounded-xl border border-primary/30 bg-accent px-4 py-3 text-sm text-foreground">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-primary" />
            <span>{notice}</span>
          </div>
        )}

        {loading ? (
          <p className="py-10 text-sm text-muted-foreground">Loading product...</p>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Product Name"
              />
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="h-10 rounded-[var(--radius)] border border-border bg-background px-3 text-sm"
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <Input
              required
              value={shortDescription}
              onChange={(e) => setShortDescription(e.target.value)}
              placeholder="Short description"
            />

            <textarea
              rows={4}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Full description"
              className="w-full rounded-[var(--radius)] border border-border bg-background p-3 text-sm"
            />

            <div className="grid gap-4 sm:grid-cols-3">
              <Input
                type="number"
                step="0.01"
                min="1"
                required
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="Price ($)"
              />
              <Input
                type="number"
                step="0.01"
                min="1"
                value={discountPrice}
                onChange={(e) => setDiscountPrice(e.target.value)}
                placeholder="Discount Price"
              />
              <Input
                value={tags}
                onChange={(e) => setTags(e.target.value)}
                placeholder="Tags (comma-separated)"
              />
            </div>

            <div className="flex justify-end pt-3">
              <Button type="submit" disabled={saving} className="h-10 px-5">
                <Save className="h-4 w-4" />
                {saving ? "Saving..." : "Save Changes"}
              </Button>
            </div>
          </form>
        )}
      </section>
    </DashboardPageShell>
  );
}
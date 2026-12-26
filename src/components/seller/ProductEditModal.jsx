"use client";

import { X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { useModalDismiss } from "@/hooks/useModalDismiss";

export function ProductEditModal({
  product,
  form,
  setForm,
  busy,
  onClose,
  onSubmit,
}) {
  useModalDismiss(Boolean(product), onClose);

  if (!product) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Update Product"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
    >
      <form
        onSubmit={onSubmit}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl space-y-4 rounded-2xl border border-border bg-card p-6 shadow-lg"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-foreground">Update Product</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1 hover:bg-muted"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <Input
            required
            value={form.title}
            onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
            placeholder="Product Name"
          />
          <Input
            required
            value={form.category}
            onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
            placeholder="Category"
          />
          <Input
            type="number"
            step="0.01"
            required
            value={form.price}
            onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))}
            placeholder="Regular Price"
          />
          <Input
            type="number"
            step="0.01"
            value={form.discountPrice}
            onChange={(e) => setForm((f) => ({ ...f, discountPrice: e.target.value }))}
            placeholder="Discount Price"
          />
        </div>

        <Input
          required
          value={form.shortDescription}
          onChange={(e) =>
            setForm((f) => ({ ...f, shortDescription: e.target.value }))
          }
          placeholder="Short Description"
        />

        <textarea
          rows={3}
          required
          value={form.description}
          onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
          className="w-full rounded-[var(--radius)] border border-border bg-background p-3 text-sm"
        />

        <Input
          value={form.fileStorageKey}
          onChange={(e) => setForm((f) => ({ ...f, fileStorageKey: e.target.value }))}
          placeholder="Private Storage Key"
        />

        <div className="grid gap-3 sm:grid-cols-2">
          <Input
            value={form.version}
            onChange={(e) => setForm((f) => ({ ...f, version: e.target.value }))}
            placeholder="Version (e.g. 1.0.1)"
          />
          <Input
            value={form.releaseNote}
            onChange={(e) => setForm((f) => ({ ...f, releaseNote: e.target.value }))}
            placeholder="Release note (notifies buyers)"
          />
        </div>

        <div className="flex justify-end gap-2">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={busy}>
            Save Changes
          </Button>
        </div>
      </form>
    </div>
  );
}
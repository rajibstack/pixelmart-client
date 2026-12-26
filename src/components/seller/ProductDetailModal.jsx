"use client";

import { X } from "lucide-react";
import { useModalDismiss } from "@/hooks/useModalDismiss";

export function ProductDetailModal({ product, onClose }) {
  useModalDismiss(Boolean(product), onClose);

  if (!product) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Product Details"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg rounded-2xl border border-border bg-card p-6 shadow-lg"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-foreground">{product.title}</h2>
            <p className="text-xs text-muted-foreground">{product.category}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1 hover:bg-muted"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="mt-4 text-sm text-muted-foreground">
          {product.description || product.shortDescription}
        </p>

        <div className="mt-4 space-y-1 font-mono text-xs text-foreground">
          <p>Status: {product.status || "Pending"}</p>
          <p>Version: v{product.currentVersion || "1.0.0"}</p>
          <p>Storage Key: {product.fileStorageKey || "N/A"}</p>
          {(product.rejectionReason || product.adminNote) && (
            <p className="text-destructive">
              Rejection Reason: {product.rejectionReason || product.adminNote}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
"use client";

import Link from "next/link";
import { Heart, ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";

export function ProductCard({
  product,
  isWishlisted,
  onToggleWishlist,
  onAddToCart,
}) {
  const id = String(product?._id || product?.id);

  return (
    <article className="group flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-5 transition hover:border-slate-300 hover:shadow-md">
      <div className="space-y-3">
        <div className="relative aspect-[16/10] overflow-hidden rounded-xl bg-slate-100">
          {product?.thumbnail || product?.image ? (
            <img
              src={product.thumbnail || product.image}
              alt={product?.title || product?.name || "Product"}
              className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.02]"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-xs font-medium text-slate-400">
              No Preview
            </div>
          )}
          <button
            type="button"
            onClick={() => onToggleWishlist(id)}
            aria-label="Toggle wishlist"
            className="absolute right-2.5 top-2.5 rounded-full border border-slate-200/80 bg-white/95 p-2 text-slate-700 shadow-sm transition hover:text-rose-600 cursor-pointer"
          >
            <Heart
              className={`h-4 w-4 ${
                isWishlisted ? "fill-rose-600 text-rose-600" : ""
              }`}
            />
          </button>
        </div>

        <div className="flex items-center justify-between gap-2">
          <Badge label={product?.category || "Digital Asset"} />
          <span className="text-sm font-bold text-slate-900">
            ${Number(product?.price || 0).toFixed(2)}
          </span>
        </div>

        <Link
          href={`/products/${id}`}
          className="block text-base font-semibold text-slate-900 hover:underline line-clamp-1"
        >
          {product?.title || product?.name || "Untitled Asset"}
        </Link>
        <p className="text-xs text-slate-500 line-clamp-2">
          {product?.description ||
            "Clean architecture, responsive layouts, and ready-to-use components."}
        </p>
      </div>

      <div className="mt-5 flex items-center gap-2">
        <Button
          variant="primary"
          className="flex-1 py-2 text-xs"
          onClick={() => onAddToCart(product)}
        >
          <ShoppingBag className="h-3.5 w-3.5" />
          Add to Cart
        </Button>
        <Link href={`/products/${id}`}>
          <Button variant="secondary" className="py-2 text-xs">
            Details
          </Button>
        </Link>
      </div>
    </article>
  );
}
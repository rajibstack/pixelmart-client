"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Heart, ShoppingBag, Star } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";

export function ProductCard({
  product,
  isWishlisted,
  onToggleWishlist,
  onAddToCart,
}) {
  const id = String(product?._id || product?.id);
  const price = Number(product?.price || 0);
  const discountPrice = Number(product?.discountPrice || 0);
  const hasDiscount = discountPrice > 0 && discountPrice < price;
  const rating = Number(product?.averageRating ?? product?.rating ?? 0);
  const sellerName =
    product?.sellerName || product?.seller?.name || "Verified Creator";

  return (
    <motion.article
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2 }}
      className="group flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-5 transition hover:border-slate-300 hover:shadow-md"
    >
      <div className="space-y-3">
        <div className="relative aspect-[16/10] overflow-hidden rounded-xl bg-slate-100">
          {product?.thumbnail || product?.image ? (
            <img
              src={product.thumbnail || product.image}
              alt={product?.title || product?.name || "Digital Asset"}
              className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-xs font-medium text-slate-400">
              No Preview
            </div>
          )}

          {onToggleWishlist ? (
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
          ) : null}
        </div>

        <div className="flex items-center justify-between gap-2">
          <Badge label={product?.category || "Digital Asset"} />
          <div className="flex items-center gap-1.5">
            {hasDiscount ? (
              <>
                <span className="text-xs text-slate-400 line-through">
                  ${price.toFixed(2)}
                </span>
                <span className="text-sm font-bold text-slate-950">
                  ${discountPrice.toFixed(2)}
                </span>
              </>
            ) : (
              <span className="text-sm font-bold text-slate-950">
                ${price.toFixed(2)}
              </span>
            )}
          </div>
        </div>

        <Link
          href={`/products/${id}`}
          className="block text-base font-semibold text-slate-900 hover:underline line-clamp-1"
        >
          {product?.title || product?.name || "Untitled Asset"}
        </Link>

        <div className="flex items-center justify-between text-xs text-slate-500">
          <span className="truncate">By {sellerName}</span>
          <span className="inline-flex items-center gap-1 font-medium text-slate-700">
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
            {rating > 0 ? rating.toFixed(1) : "New"}
          </span>
        </div>
      </div>

      <div className="mt-5 flex items-center gap-2">
        <Link href={`/products/${id}`} className="flex-1">
          <Button variant="primary" className="w-full py-2 text-xs">
            View Details
          </Button>
        </Link>
        {onAddToCart ? (
          <Button
            variant="secondary"
            className="py-2 px-3 text-xs"
            onClick={() => onAddToCart(product)}
            aria-label="Add to cart"
          >
            <ShoppingBag className="h-3.5 w-3.5" />
          </Button>
        ) : null}
      </div>
    </motion.article>
  );
}
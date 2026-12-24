"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Heart, ShoppingBag, Star, GitCompareArrows } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { VerifiedSellerBadge } from "@/components/ui/VerifiedSellerBadge";
import { getCompareIds, toggleCompareId } from "@/lib/compare";

export function ProductCard({
  product,
  isWishlisted,
  onToggleWishlist,
  onAddToCart,
  onCompareChange,
  onCompareLimit,
}) {
  const id = String(product?._id || product?.id);
  const price = Number(product?.price || 0);
  const discountPrice = Number(product?.discountPrice || 0);
  const hasDiscount = discountPrice > 0 && discountPrice < price;
  const rating = Number(product?.averageRating ?? product?.rating ?? 0);
  const sellerName =
    product?.sellerName || product?.seller?.name || "Verified Creator";
  const isVerifiedSeller = Boolean(
    product?.isVerifiedSeller ||
      product?.seller?.isVerifiedSeller ||
      product?.sellerVerificationStatus === "verified"
  );

  const [isCompared, setIsCompared] = useState(false);

  useEffect(() => {
    setIsCompared(getCompareIds().includes(id));

    function handleCompareUpdated(event) {
      const ids = Array.isArray(event?.detail?.ids)
        ? event.detail.ids.map(String)
        : getCompareIds();
      setIsCompared(ids.includes(id));
    }

    window.addEventListener("pixelmart:compare-updated", handleCompareUpdated);
    return () => {
      window.removeEventListener(
        "pixelmart:compare-updated",
        handleCompareUpdated
      );
    };
  }, [id]);

  function handleCompareClick() {
    const result = toggleCompareId(id);
    if (result.limitReached) {
      onCompareLimit?.("You can compare up to 3 products at a time.");
      return;
    }
    setIsCompared(result.added);
    onCompareChange?.(result);
  }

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

          <div className="absolute right-2.5 top-2.5 flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleCompareClick}
              aria-label="Toggle compare"
              aria-pressed={isCompared}
              title={isCompared ? "Remove from compare" : "Add to compare"}
              className={`cursor-pointer rounded-full border p-2 shadow-sm transition ${
                isCompared
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-slate-200/80 bg-white/95 text-slate-700 hover:text-primary"
              }`}
            >
              <GitCompareArrows className="h-4 w-4" />
            </button>

            {onToggleWishlist ? (
              <button
                type="button"
                onClick={() => onToggleWishlist(id)}
                aria-label="Toggle wishlist"
                className="cursor-pointer rounded-full border border-slate-200/80 bg-white/95 p-2 text-slate-700 shadow-sm transition hover:text-rose-600"
              >
                <Heart
                  className={`h-4 w-4 ${
                    isWishlisted ? "fill-rose-600 text-rose-600" : ""
                  }`}
                />
              </button>
            ) : null}
          </div>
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
          className="line-clamp-1 block text-base font-semibold text-slate-900 hover:underline"
        >
          {product?.title || product?.name || "Untitled Asset"}
        </Link>

        <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
          <div className="flex min-w-0 items-center gap-1.5">
            <span className="truncate">By {sellerName}</span>
            <VerifiedSellerBadge verified={isVerifiedSeller} />
          </div>
          <span className="inline-flex shrink-0 items-center gap-1 font-medium text-slate-700">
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
            className="px-3 py-2 text-xs"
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

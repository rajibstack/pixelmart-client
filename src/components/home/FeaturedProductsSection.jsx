"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { ProductCard } from "./ProductCard";

function toIdSet(source) {
  if (!source) return new Set();
  if (source instanceof Set) {
    return new Set(Array.from(source, (v) => String(v)));
  }
  if (Array.isArray(source)) {
    return new Set(source.map((v) => String(v)));
  }
  return new Set();
}

export function FeaturedProductsSection({
  products = [],
  loading,
  wishlistIds,
  onToggleWishlist,
  onAddToCart,
}) {
  const [liveIds, setLiveIds] = useState(() => toIdSet(wishlistIds));

  useEffect(() => {
    setLiveIds(toIdSet(wishlistIds));
  }, [wishlistIds]);

  useEffect(() => {
    function handleWishlistUpdated(event) {
      const detail = event?.detail;
      if (Array.isArray(detail?.ids)) {
        setLiveIds(toIdSet(detail.ids));
        return;
      }
      if (detail?.productId !== undefined) {
        const pid = String(detail.productId);
        setLiveIds((prev) => {
          const next = new Set(prev);
          if (detail.wishlisted === false) next.delete(pid);
          else if (detail.wishlisted === true) next.add(pid);
          else if (next.has(pid)) next.delete(pid);
          else next.add(pid);
          return next;
        });
      }
    }

    window.addEventListener("pixelmart:wishlist-updated", handleWishlistUpdated);
    return () => {
      window.removeEventListener("pixelmart:wishlist-updated", handleWishlistUpdated);
    };
  }, []);

  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.45 }}
      className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Badge label="Featured" />
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
            Featured Digital Products
          </h2>
        </div>
        <Link
          href="/catalog"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-700 hover:text-slate-950"
        >
          View all assets
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {loading ? (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div
              key={n}
              className="h-72 animate-pulse rounded-2xl border border-slate-200/80 bg-slate-50"
            />
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-slate-50/60 p-10 text-center text-sm text-slate-600">
          No approved products available yet.
        </div>
      ) : (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {products.slice(0, 6).map((product) => {
            const id = String(product?._id || product?.id || product?.productId);
            return (
              <ProductCard
                key={id}
                product={product}
                isWishlisted={liveIds.has(id)}
                onToggleWishlist={onToggleWishlist}
                onAddToCart={onAddToCart}
              />
            );
          })}
        </div>
      )}
    </motion.section>
  );
}
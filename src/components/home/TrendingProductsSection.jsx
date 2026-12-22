"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Flame } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { ProductCard } from "./ProductCard";

export function TrendingProductsSection({
  products = [],
  loading,
  wishlistIds,
  onToggleWishlist,
  onAddToCart,
}) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.45 }}
      className="border-y border-slate-100 bg-slate-50/60"
    >
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="inline-flex items-center gap-2">
              <Badge label="Most Popular" />
              <span className="inline-flex items-center gap-1 text-xs font-medium text-amber-600">
                <Flame className="h-3.5 w-3.5" />
                Top Selling
              </span>
            </div>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
              Trending Products
            </h2>
          </div>
          <Link
            href="/catalog?sort=best-selling"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-700 hover:text-slate-950"
          >
            Browse best sellers
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {loading ? (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-72 rounded-2xl border border-slate-200/80 bg-white animate-pulse"
              />
            ))}
          </div>
        ) : (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {products.slice(0, 3).map((product) => {
              const id = String(product?._id || product?.id);
              return (
                <ProductCard
                  key={id}
                  product={product}
                  isWishlisted={wishlistIds.includes(id)}
                  onToggleWishlist={onToggleWishlist}
                  onAddToCart={onAddToCart}
                />
              );
            })}
          </div>
        )}
      </div>
    </motion.section>
  );
}
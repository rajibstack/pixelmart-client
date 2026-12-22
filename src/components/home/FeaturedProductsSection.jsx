"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { ProductCard } from "./ProductCard";

export function FeaturedProductsSection({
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
              className="h-72 rounded-2xl border border-slate-200/80 bg-slate-50 animate-pulse"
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
    </motion.section>
  );
}
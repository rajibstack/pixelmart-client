"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { ProductCard } from "./ProductCard";

export function TrendingProductsSection({
  categories,
  selectedCategory,
  onSelectCategory,
  loading,
  products,
  wishlistIds,
  onToggleWishlist,
  onAddToCart,
  onResetFilters,
}) {
  return (
    <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Badge label="Curated Picks" />
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
            Trending Digital Products
          </h2>
        </div>
        <Link
          href="/catalog"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-700 hover:text-slate-950"
        >
          View all items
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      <div className="mt-6 flex flex-wrap gap-2">
        {categories.map((category) => {
          const active = selectedCategory === category;
          return (
            <button
              key={category}
              type="button"
              onClick={() => onSelectCategory(category)}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition cursor-pointer ${
                active
                  ? "bg-slate-900 text-white"
                  : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900"
              }`}
            >
              {category}
            </button>
          );
        })}
      </div>

      {loading ? (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-64 rounded-2xl border border-slate-200/80 bg-slate-50 animate-pulse"
            />
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-slate-50/60 p-10 text-center">
          <p className="text-sm font-medium text-slate-700">
            এই ফিল্টারে কোনো প্রোডাক্ট পাওয়া যায়নি।
          </p>
          <div className="mt-4 flex justify-center gap-3">
            <Button variant="secondary" onClick={onResetFilters}>
              Reset Filters
            </Button>
            <Link href="/catalog">
              <Button variant="primary">Browse Full Catalog</Button>
            </Link>
          </div>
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
    </section>
  );
}
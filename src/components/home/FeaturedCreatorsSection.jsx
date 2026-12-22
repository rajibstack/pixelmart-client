"use client";

import { motion } from "framer-motion";
import { PackageCheck } from "lucide-react";
import { Badge } from "@/components/ui/Badge";

export function FeaturedCreatorsSection({ creators = [] }) {
  if (creators.length === 0) return null;

  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.45 }}
      className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8"
    >
      <div>
        <Badge label="Top Sellers" />
        <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
          Featured Creators
        </h2>
      </div>

      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {creators.map((creator) => (
          <motion.div
            key={creator.name}
            whileHover={{ y: -3 }}
            className="flex items-center gap-4 rounded-2xl border border-slate-200/90 bg-white p-5 transition hover:border-slate-300 hover:shadow-sm"
          >
            {creator.image ? (
              <img
                src={creator.image}
                alt={creator.name}
                className="h-12 w-12 rounded-full object-cover border border-slate-200"
              />
            ) : (
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-slate-900 text-sm font-bold text-white">
                {creator.name.slice(0, 1).toUpperCase()}
              </div>
            )}
            <div className="min-w-0">
              <h3 className="truncate text-sm font-bold text-slate-900">
                {creator.name}
              </h3>
              <p className="mt-0.5 inline-flex items-center gap-1 text-xs text-slate-500">
                <PackageCheck className="h-3.5 w-3.5 text-emerald-600" />
                {creator.count} published{" "}
                {creator.count === 1 ? "product" : "products"}
              </p>
            </div>
          </motion.div>
        ))}
      </div>
    </motion.section>
  );
}
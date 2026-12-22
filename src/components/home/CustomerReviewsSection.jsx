"use client";

import { motion } from "framer-motion";
import { Star } from "lucide-react";
import { Badge } from "@/components/ui/Badge";

export function CustomerReviewsSection({ reviews = [] }) {
  if (reviews.length === 0) return null;

  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.45 }}
      className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8"
    >
      <div>
        <Badge label="Customer Reviews" />
        <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
          Trusted by developers & designers
        </h2>
      </div>

      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {reviews.slice(0, 4).map((review, idx) => (
          <motion.div
            key={review._id || review.id || idx}
            whileHover={{ y: -3 }}
            className="flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-6"
          >
            <div>
              <div className="flex items-center gap-0.5">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={`h-4 w-4 ${
                      i < Math.round(Number(review.rating || 5))
                        ? "fill-amber-400 text-amber-400"
                        : "text-slate-200"
                    }`}
                  />
                ))}
              </div>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">
                &ldquo;{review.comment || review.text}&rdquo;
              </p>
            </div>

            <div className="mt-5 border-t border-slate-100 pt-3">
              <p className="text-sm font-semibold text-slate-900">
                {review.reviewerName || review.userName || "Verified Buyer"}
              </p>
              <p className="truncate text-xs text-slate-500">
                {review.productTitle || review.productName || "Digital Asset"}
              </p>
            </div>
          </motion.div>
        ))}
      </div>
    </motion.section>
  );
}
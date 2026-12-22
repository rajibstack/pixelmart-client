"use client";

import Link from "next/link";
import { useState } from "react";
import { motion } from "framer-motion";
import { PackageCheck, ExternalLink } from "lucide-react";
import { Badge } from "@/components/ui/Badge";

function CreatorAvatar({ creator }) {
  const [imgFailed, setImgFailed] = useState(false);
  const name = creator?.name || "Verified Creator";
  const src = creator?.image || creator?.avatar || creator?.profileImage || "";

  if (!src || imgFailed) {
    return (
      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-slate-900 text-sm font-bold text-white">
        {name.slice(0, 1).toUpperCase()}
      </div>
    );
  }

  return (
    <img
      key={src}
      src={src}
      alt={name}
      onError={() => setImgFailed(true)}
      className="h-12 w-12 shrink-0 rounded-full border border-slate-200 object-cover"
    />
  );
}

export function FeaturedCreatorsSection({ creators = [] }) {
  if (!Array.isArray(creators) || creators.length === 0) return null;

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
        {creators.map((creator, idx) => {
          const name = creator?.name || "Verified Creator";
          const count = Number(creator?.count || 0);
          const profileHref =
            creator?.profileUrl ||
            (creator?.sellerId
              ? `/creators/${encodeURIComponent(creator.sellerId)}`
              : `/catalog?q=${encodeURIComponent(name)}`);

          return (
            <motion.div
              key={creator?.sellerId || `${name}-${idx}`}
              whileHover={{ y: -3 }}
              className="flex items-center gap-4 rounded-2xl border border-slate-200/90 bg-white p-5 transition hover:border-slate-300 hover:shadow-sm"
            >
              <CreatorAvatar creator={creator} />

              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <Link
                    href={profileHref}
                    className="truncate text-sm font-bold text-slate-900 hover:text-indigo-600"
                  >
                    {name}
                  </Link>
                  <ExternalLink className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                </div>

                <p className="mt-0.5 inline-flex items-center gap-1 text-xs text-slate-500">
                  <PackageCheck className="h-3.5 w-3.5 text-emerald-600" />
                  {count} published {count === 1 ? "product" : "products"}
                </p>
              </div>
            </motion.div>
          );
        })}
      </div>
    </motion.section>
  );
}
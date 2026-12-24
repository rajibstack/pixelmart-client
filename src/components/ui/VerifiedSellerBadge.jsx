"use client";

import { BadgeCheck } from "lucide-react";

export function VerifiedSellerBadge({ verified = false, className = "" }) {
  if (!verified) return null;

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 ${className}`}
      title="Verified Seller"
    >
      <BadgeCheck className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
      <span>Verified</span>
    </span>
  );
}
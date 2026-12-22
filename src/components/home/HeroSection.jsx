"use client";

import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Layers,
  Search,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";

export function HeroSection({
  currentUser,
  searchQuery,
  onSearchChange,
}) {
  return (
    <section className="border-b border-slate-100 bg-gradient-to-b from-slate-50/90 via-white to-white">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
        <div className="grid items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2">
              <Badge label="PixelMart Marketplace" />
              <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-600">
                <Sparkles className="h-3.5 w-3.5 text-indigo-600" />
                Instant Digital Delivery
              </span>
            </div>

            <h1 className="text-4xl font-bold tracking-tight text-slate-950 sm:text-5xl lg:text-6xl">
              Ship faster with{" "}
              <span className="bg-[image:var(--brand-gradient)] bg-clip-text text-transparent">
                production-ready
              </span>{" "}
              digital assets.
            </h1>

            <p className="max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
              Next.js starters, UI kits, design systems, and source code
              curated for developers and studios—with role-based dashboards and
              instant licensing.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link href="/catalog">
                <Button variant="primary" className="h-11 px-6">
                  Explore Catalog
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href={currentUser ? "/dashboard" : "/become-a-seller"}>
                <Button variant="secondary" className="h-11 px-6">
                  {currentUser ? "Open Dashboard" : "Become a Seller"}
                </Button>
              </Link>
            </div>

            <div className="grid grid-cols-3 gap-4 border-t border-slate-200/80 pt-6 max-w-lg">
              <div>
                <p className="text-2xl font-bold text-slate-950">35+</p>
                <p className="text-xs text-slate-500">Routes & Views</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-slate-950">RBAC</p>
                <p className="text-xs text-slate-500">Buyer · Seller · Admin</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-slate-950">100%</p>
                <p className="text-xs text-slate-500">Verified Licenses</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm space-y-5">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-slate-900">
                  Quick Asset Finder
                </span>
                <Layers className="h-4 w-4 text-slate-500" />
              </div>

              <div className="relative">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => onSearchChange(e.target.value)}
                  placeholder="Search UI kits, templates, code..."
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/60 py-2.5 pl-10 pr-4 text-sm text-slate-900 outline-none transition focus:border-slate-400 focus:bg-white"
                />
              </div>

              <div className="space-y-2.5 text-sm text-slate-600">
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                  <span>Synced Cart & Wishlist across storefront</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <ShieldCheck className="h-4 w-4 text-indigo-600 shrink-0" />
                  <span>Protected checkout & invoice history</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
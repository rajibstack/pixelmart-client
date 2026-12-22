"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Code2,
  FileCode2,
  Layers,
  Palette,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { SearchBar } from "./SearchBar";

const ASSET_PREVIEWS = [
  {
    title: "UI Kits & Systems",
    meta: "Figma · Auto Layout",
    tag: "UI Kit",
    icon: Palette,
    accent: "from-indigo-50 to-sky-50 border-indigo-100",
    iconColor: "text-indigo-600",
  },
  {
    title: "Next.js Starters",
    meta: "App Router · Tailwind",
    tag: "Template",
    icon: Code2,
    accent: "from-emerald-50 to-teal-50 border-emerald-100",
    iconColor: "text-emerald-600",
  },
  {
    title: "Icon & Vector Packs",
    meta: "SVG · 1,200+ Icons",
    tag: "Graphics",
    icon: Layers,
    accent: "from-amber-50 to-orange-50 border-amber-100",
    iconColor: "text-amber-600",
  },
  {
    title: "Full-Stack Source",
    meta: "Express · MongoDB",
    tag: "Source Code",
    icon: FileCode2,
    accent: "from-rose-50 to-pink-50 border-rose-100",
    iconColor: "text-rose-600",
  },
];

export function HeroSection({ currentUser }) {
  return (
    <section className="overflow-hidden border-b border-slate-100 bg-gradient-to-b from-slate-50/90 via-white to-white">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: "easeOut" }}
            className="space-y-6 lg:col-span-7"
          >
            <div className="inline-flex items-center gap-2">
              <Badge label="PixelMart Marketplace" />
              <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-600">
                <Sparkles className="h-3.5 w-3.5 text-indigo-600" />
                Instant Digital Delivery
              </span>
            </div>

            <h1 className="text-4xl font-bold tracking-tight text-slate-950 sm:text-5xl lg:text-6xl">
              Discover & buy{" "}
              <span className="bg-[image:var(--brand-gradient)] bg-clip-text text-transparent">
                production-ready
              </span>{" "}
              digital assets.
            </h1>

            <p className="max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
              Explore curated UI kits, Next.js templates, source code, and
              creative graphics built by verified creators with instant licensing.
            </p>

            <div className="max-w-xl">
              <SearchBar />
              <p className="mt-2 text-xs text-slate-500">
                Try searching: <span className="font-medium">SaaS</span>,{" "}
                <span className="font-medium">Figma</span>,{" "}
                <span className="font-medium">Next.js</span>,{" "}
                <span className="font-medium">Icons</span>
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link href="/catalog">
                <Button variant="primary" className="h-11 px-6">
                  Explore Products
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href={currentUser ? "/dashboard" : "/become-a-seller"}>
                <Button variant="secondary" className="h-11 px-6">
                  {currentUser ? "Open Dashboard" : "Become a Seller"}
                </Button>
              </Link>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.1, ease: "easeOut" }}
            className="lg:col-span-5"
          >
            <div className="grid grid-cols-2 gap-4">
              {ASSET_PREVIEWS.map((item, idx) => {
                const Icon = item.icon;
                return (
                  <motion.div
                    key={item.title}
                    whileHover={{ y: -4 }}
                    transition={{ duration: 0.2 }}
                    className={`rounded-2xl border bg-gradient-to-br p-5 shadow-sm ${item.accent} ${
                      idx % 2 === 1 ? "mt-6" : ""
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white shadow-sm">
                        <Icon className={`h-5 w-5 ${item.iconColor}`} />
                      </span>
                      <span className="rounded-full bg-white/80 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700">
                        {item.tag}
                      </span>
                    </div>
                    <h3 className="mt-4 text-sm font-bold text-slate-900">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-xs text-slate-600">{item.meta}</p>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
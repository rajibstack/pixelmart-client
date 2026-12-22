"use client";

import { motion } from "framer-motion";
import { Download, FileCheck2, ShieldCheck, Store } from "lucide-react";
import { Badge } from "@/components/ui/Badge";

const FEATURES = [
  {
    title: "Secure Purchases",
    desc: "Protected checkout powered by Stripe with verified order records and downloadable invoices.",
    icon: ShieldCheck,
  },
  {
    title: "Instant Downloads",
    desc: "Access your licensed digital files, updates, and documentation immediately after purchase.",
    icon: Download,
  },
  {
    title: "Creator-Friendly Tools",
    desc: "Publish products, track sales analytics, and manage earnings from a dedicated seller workspace.",
    icon: Store,
  },
  {
    title: "Transparent Product Info",
    desc: "Clear compatibility details, file formats, real buyer ratings, and upfront pricing.",
    icon: FileCheck2,
  },
];

export function WhyChooseSection() {
  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.45 }}
      className="border-y border-slate-100 bg-slate-50/70"
    >
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <Badge label="Why PixelMart" />
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
            Built for buyers and digital creators
          </h2>
        </div>

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((item) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.title}
                whileHover={{ y: -3 }}
                className="rounded-2xl border border-slate-200/90 bg-white p-6"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-900">
                  <Icon className="h-5 w-5" />
                </span>
                <h3 className="mt-4 text-base font-bold text-slate-950">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {item.desc}
                </p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </motion.section>
  );
}
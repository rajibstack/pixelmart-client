"use client";

import { motion } from "framer-motion";
import { Badge } from "@/components/ui/Badge";

const STEPS = [
  {
    step: "01",
    title: "Browse & Preview",
    desc: "Filter by category, software, or keyword and inspect full product details.",
  },
  {
    step: "02",
    title: "Secure Checkout",
    desc: "Sign in to complete your purchase safely with instant invoice generation.",
  },
  {
    step: "03",
    title: "Download & Ship",
    desc: "Download your assets immediately and accelerate your next project.",
  },
];

export function HowItWorksSection() {
  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.45 }}
      className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8"
    >
      <div className="max-w-2xl">
        <Badge label="How It Works" />
        <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
          From discovery to download in 3 steps
        </h2>
      </div>

      <div className="mt-8 grid gap-6 md:grid-cols-3">
        {STEPS.map((item) => (
          <div
            key={item.step}
            className="rounded-2xl border border-slate-200/90 bg-white p-6"
          >
            <span className="font-mono text-xs font-bold text-indigo-600">
              STEP {item.step}
            </span>
            <h3 className="mt-2 text-lg font-bold text-slate-950">
              {item.title}
            </h3>
            <p className="mt-2 text-sm text-slate-600">{item.desc}</p>
          </div>
        ))}
      </div>
    </motion.section>
  );
}
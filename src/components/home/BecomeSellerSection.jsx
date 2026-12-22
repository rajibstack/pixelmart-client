"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/Button";

export function BecomeSellerSection() {
  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.45 }}
      className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8"
    >
      <div className="rounded-3xl bg-slate-950 px-6 py-12 text-white sm:px-12 sm:py-16">
        <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
          <div className="max-w-2xl space-y-3">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Turn your digital creations into income.
            </h2>
            <p className="text-sm text-slate-300 sm:text-base">
              Apply to become a PixelMart seller, upload your templates or UI
              kits, and reach developers and studios worldwide.
            </p>
          </div>
          <Link href="/become-a-seller">
            <Button
              variant="secondary"
              className="h-11 bg-white px-6 text-slate-950 hover:bg-slate-100"
            >
              Become a Seller
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </div>
    </motion.section>
  );
}
"use client";

import Link from "next/link";
import { AlertTriangle, ShoppingBag, ArrowLeft } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";

export default function PaymentCancelledPage() {
  return (
    <div className="flex min-h-screen flex-col bg-muted/30 text-foreground">
      <Navbar />

      <main className="mx-auto flex w-full max-w-xl flex-1 items-center px-4 py-16 sm:px-6">
        <section className="w-full space-y-6 rounded-3xl border border-border bg-card p-8 text-center shadow-xs">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-muted text-foreground">
            <AlertTriangle className="h-8 w-8 text-amber-500" />
          </div>

          <div className="space-y-2">
            <Badge variant="secondary" className="font-mono text-[11px] uppercase">
              Payment Cancelled
            </Badge>
            <h1 className="text-3xl font-extrabold tracking-tight text-foreground">
              Checkout was cancelled
            </h1>
            <p className="text-sm text-muted-foreground">
              You exited the payment gateway before completing the order. You can resume
              anytime from the catalog.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <Link href="/checkout" className="flex-1">
              <Button className="h-11 w-full">
                <ShoppingBag className="h-4 w-4" />
                Resume Checkout
              </Button>
            </Link>
            <Link href="/catalog" className="flex-1">
              <Button variant="secondary" className="h-11 w-full">
                <ArrowLeft className="h-4 w-4" />
                Browse Catalog
              </Button>
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
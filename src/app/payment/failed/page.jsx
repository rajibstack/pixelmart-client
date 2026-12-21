"use client";

import Link from "next/link";
import { XCircle, RotateCcw, ArrowLeft } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";

export default function PaymentFailedPage() {
  return (
    <div className="flex min-h-screen flex-col bg-muted/30 text-foreground">
      <Navbar />

      <main className="mx-auto flex w-full max-w-xl flex-1 items-center px-4 py-16 sm:px-6">
        <section className="w-full space-y-6 rounded-3xl border border-border bg-card p-8 text-center shadow-xs">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-destructive/10 text-destructive">
            <XCircle className="h-9 w-9" />
          </div>

          <div className="space-y-2">
            <Badge variant="destructive" className="font-mono text-[11px] uppercase">
              Payment Failed
            </Badge>
            <h1 className="text-3xl font-extrabold tracking-tight text-foreground">
              We could not process your payment
            </h1>
            <p className="text-sm text-muted-foreground">
              No charges were finalized. Please check your card or gateway balance and try
              again.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <Link href="/checkout" className="flex-1">
              <Button className="h-11 w-full">
                <RotateCcw className="h-4 w-4" />
                Try Again
              </Button>
            </Link>
            <Link href="/catalog" className="flex-1">
              <Button variant="secondary" className="h-11 w-full">
                <ArrowLeft className="h-4 w-4" />
                Back to Catalog
              </Button>
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
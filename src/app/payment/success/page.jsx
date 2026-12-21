"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Download, ArrowRight, ShoppingBag } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";

function PaymentSuccessContent() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get("orderId") || searchParams.get("session_id") || "Confirmed";

  return (
    <div className="flex min-h-screen flex-col bg-muted/30 text-foreground">
      <Navbar />

      <main className="mx-auto flex w-full max-w-xl flex-1 items-center px-4 py-16 sm:px-6">
        <section className="w-full space-y-6 rounded-3xl border border-border bg-card p-8 text-center shadow-xs">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-accent text-primary">
            <CheckCircle2 className="h-9 w-9" />
          </div>

          <div className="space-y-2">
            <Badge className="font-mono text-[11px] uppercase">Payment Verified</Badge>
            <h1 className="text-3xl font-extrabold tracking-tight text-foreground">
              Thank you for your purchase
            </h1>
            <p className="text-sm text-muted-foreground">
              Your digital asset and license key are now ready inside your Buyer
              Dashboard.
            </p>
          </div>

          <div className="rounded-2xl border border-border bg-muted/40 px-4 py-3 font-mono text-xs text-foreground">
            Reference: {orderId}
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <Link href="/dashboard/buyer" className="flex-1">
              <Button className="h-11 w-full">
                <Download className="h-4 w-4" />
                Go to Purchases
              </Button>
            </Link>
            <Link href="/catalog" className="flex-1">
              <Button variant="secondary" className="h-11 w-full">
                <ShoppingBag className="h-4 w-4" />
                Explore More
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

export default function PaymentSuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-background text-sm text-muted-foreground">
          Verifying payment...
        </div>
      }
    >
      <PaymentSuccessContent />
    </Suspense>
  );
}
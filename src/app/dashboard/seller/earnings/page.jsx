"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, DollarSign, Wallet, ShieldCheck, AlertCircle } from "lucide-react";
import { Logo } from "@/components/layout/Logo";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/Table";
import { authClient } from "@/lib/auth-client";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export default function SellerEarningsPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ estimatedEarnings: 0, totalSales: 0 });
  const [series, setSeries] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadEarnings() {
      try {
        const session = await authClient.getSession();
        if (!active) return;

        const currentUser = session?.data?.user || null;
        if (!currentUser) {
          router.replace("/login?next=/dashboard/seller/earnings");
          return;
        }
        if (currentUser.role === "admin") {
          router.replace("/dashboard/admin");
          return;
        }
        if (currentUser.role !== "seller") {
          router.replace("/become-a-seller");
          return;
        }

        const res = await fetch(`${API_BASE}/api/seller/dashboard`, {
          credentials: "include",
        });
        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          throw new Error(err?.message || "Failed to load earnings.");
        }

        const data = await res.json();
        if (active) {
          setStats(data?.stats || { estimatedEarnings: 0, totalSales: 0 });
          setSeries(Array.isArray(data?.monthlySeries) ? data.monthlySeries : []);
        }
      } catch (err) {
        if (active) setError(err?.message || "Could not fetch earnings summary.");
      } finally {
        if (active) setLoading(false);
      }
    }

    loadEarnings();
    return () => {
      active = false;
    };
  }, [router]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-muted/30 text-sm text-muted-foreground">
        Loading earnings summary...
      </div>
    );
  }

  const netEarnings = Number(stats.estimatedEarnings || 0);
  const grossEstimate = netEarnings / 0.9;
  const platformFee = grossEstimate - netEarnings;

  return (
    <div className="flex min-h-screen flex-col bg-muted/30 text-foreground">
      <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Logo />
          <Link href="/dashboard/seller">
            <Button variant="secondary" className="h-9 px-3.5 text-xs">
              <ArrowLeft className="h-4 w-4" />
              Back to Overview
            </Button>
          </Link>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6 px-4 py-8 sm:px-6 lg:px-8">
        <section className="rounded-3xl border border-border bg-card p-6 shadow-xs">
          <Badge variant="secondary" className="font-mono text-[11px] uppercase">
            Revenue & Payouts
          </Badge>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
            Seller Earnings
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Creators retain 90% of paid orders after the 10% PixelMart platform fee.
          </p>
        </section>

        {error && (
          <div className="flex items-center gap-2.5 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <section className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-border bg-card p-5 shadow-xs">
            <div className="flex items-center justify-between pb-2">
              <h2 className="text-xs font-medium text-muted-foreground">Net Earnings (90%)</h2>
              <Wallet className="h-4 w-4 text-primary" />
            </div>
            <p className="text-2xl font-extrabold text-foreground">${netEarnings.toFixed(2)}</p>
          </div>

          <div className="rounded-2xl border border-border bg-card p-5 shadow-xs">
            <div className="flex items-center justify-between pb-2">
              <h2 className="text-xs font-medium text-muted-foreground">Platform Fee (10%)</h2>
              <ShieldCheck className="h-4 w-4 text-primary" />
            </div>
            <p className="text-2xl font-extrabold text-foreground">${platformFee.toFixed(2)}</p>
          </div>

          <div className="rounded-2xl border border-border bg-card p-5 shadow-xs">
            <div className="flex items-center justify-between pb-2">
              <h2 className="text-xs font-medium text-muted-foreground">Total Sales Count</h2>
              <DollarSign className="h-4 w-4 text-primary" />
            </div>
            <p className="text-2xl font-extrabold text-foreground">{stats.totalSales ?? 0}</p>
          </div>
        </section>

        <section className="rounded-2xl border border-border bg-card p-6 shadow-xs">
          <h2 className="mb-4 text-lg font-bold text-foreground">Monthly Earnings</h2>
          {series.length === 0 ? (
            <p className="rounded-xl border border-dashed border-border bg-muted/30 p-8 text-center text-sm text-muted-foreground">
              No monthly payout data available yet.
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Month</TableHead>
                  <TableHead className="text-right">Net Earnings</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {series.map((row) => (
                  <TableRow key={row.month}>
                    <TableCell className="font-mono text-xs">{row.month}</TableCell>
                    <TableCell className="text-right font-semibold text-foreground">
                      ${Number(row.earnings || 0).toFixed(2)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </section>
      </main>
    </div>
  );
}
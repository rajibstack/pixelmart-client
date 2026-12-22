"use client";

import { useEffect, useState } from "react";
import { DollarSign, Wallet, ShieldCheck, AlertCircle } from "lucide-react";
import { DashboardPageShell } from "@/components/layout/DashboardPageShell";
import { Badge } from "@/components/ui/Badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/Table";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export default function SellerEarningsPage() {
  const [stats, setStats] = useState({ estimatedEarnings: 0, totalSales: 0 });
  const [series, setSeries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadEarnings() {
      try {
        const res = await fetch(`${API_BASE}/api/seller/dashboard`, {
          credentials: "include",
          cache: "no-store",
        });
        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          throw new Error(err?.message || "Failed to load earnings.");
        }

        const data = await res.json();
        const payload = data?.data && typeof data.data === "object" ? data.data : data;
        if (active) {
          setStats(payload?.stats || { estimatedEarnings: 0, totalSales: 0 });
          setSeries(Array.isArray(payload?.monthlySeries) ? payload.monthlySeries : []);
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
  }, []);

  const netEarnings = Math.max(0, Number(stats.estimatedEarnings || 0));
  const grossEstimate = netEarnings > 0 ? netEarnings / 0.9 : 0;
  const platformFee = Math.max(0, grossEstimate - netEarnings);

  return (
    <DashboardPageShell
      allowedRoles={["seller"]}
      loginNextPath="/dashboard/seller/earnings"
      backHref="/dashboard/seller"
      backLabel="Back to Overview"
      loadingText="Loading earnings summary..."
    >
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
        {loading ? (
          <p className="py-8 text-center text-sm text-muted-foreground">Loading monthly data...</p>
        ) : series.length === 0 ? (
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
    </DashboardPageShell>
  );
}
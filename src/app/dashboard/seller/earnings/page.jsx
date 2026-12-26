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

const API_BASE = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000").replace(
  /\/+$/,
  ""
);

function extractSales(payload) {
  if (Array.isArray(payload?.sales)) return payload.sales;
  if (Array.isArray(payload?.data?.sales)) return payload.data.sales;
  if (Array.isArray(payload?.data)) return payload.data;
  return [];
}

export default function SellerEarningsPage() {
  const [sales, setSales] = useState([]);
  const [summary, setSummary] = useState({
    gross: 0,
    commission: 0,
    net: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadEarnings() {
      try {
        const res = await fetch(`${API_BASE}/api/seller/sales`, {
          credentials: "include",
          cache: "no-store",
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          throw new Error(data?.message || "Failed to load earnings.");
        }

        const paidRows = extractSales(data).filter((row) => {
          const st = String(row.paymentStatus || row.status || "paid").toLowerCase();
          return st === "paid" || st === "completed" || st === "succeeded";
        });

        const gross = paidRows.reduce(
          (sum, r) => sum + Number(r.grossAmount ?? r.price ?? r.amount ?? 0),
          0
        );
        const commission = Number((gross * 0.1).toFixed(2));
        const net = Number((gross - commission).toFixed(2));

        if (active) {
          setSales(paidRows);
          setSummary({ gross, commission, net });
          setError("");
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

  return (
    <DashboardPageShell
      allowedRoles={["seller"]}
      loginNextPath="/dashboard/seller/earnings"
      backHref="/dashboard/seller"
      backLabel="Back to Overview"
      loadingText="Loading earnings summary..."
    >
      <div className="min-w-0 space-y-7">
        <section className="rounded-3xl border border-border bg-card p-6 shadow-xs sm:p-7">
          <Badge variant="secondary" className="font-mono text-[11px] uppercase">
            Revenue &amp; Reporting
          </Badge>
          <h1 className="mt-2.5 text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
            Seller Earnings
          </h1>
          <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
            Creators retain 90% of verified paid orders after the 10% platform commission.
          </p>
        </section>

        {error && (
          <div className="flex items-center gap-2.5 rounded-2xl border border-destructive/30 bg-destructive/10 px-4 py-3.5 text-sm text-destructive">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <section className="grid min-w-0 gap-5 sm:grid-cols-3">
          <div className="min-w-0 rounded-2xl border border-border bg-card p-5 shadow-xs sm:p-6">
            <div className="flex items-center justify-between gap-2 pb-3">
              <h2 className="text-xs font-medium text-muted-foreground">Gross Sales</h2>
              <DollarSign className="h-4 w-4 shrink-0 text-primary" />
            </div>
            <p className="truncate text-2xl font-extrabold text-foreground">
              ${summary.gross.toFixed(2)}
            </p>
          </div>

          <div className="min-w-0 rounded-2xl border border-border bg-card p-5 shadow-xs sm:p-6">
            <div className="flex items-center justify-between gap-2 pb-3">
              <h2 className="text-xs font-medium text-muted-foreground">Platform Fee (10%)</h2>
              <ShieldCheck className="h-4 w-4 shrink-0 text-primary" />
            </div>
            <p className="truncate text-2xl font-extrabold text-foreground">
              ${summary.commission.toFixed(2)}
            </p>
          </div>

          <div className="min-w-0 rounded-2xl border border-border bg-card p-5 shadow-xs sm:p-6">
            <div className="flex items-center justify-between gap-2 pb-3">
              <h2 className="text-xs font-medium text-muted-foreground">Net Earnings (90%)</h2>
              <Wallet className="h-4 w-4 shrink-0 text-primary" />
            </div>
            <p className="truncate text-2xl font-extrabold text-primary">
              ${summary.net.toFixed(2)}
            </p>
          </div>
        </section>

        <section className="min-w-0 space-y-5 rounded-3xl border border-border bg-card p-6 shadow-xs sm:p-7">
          <h2 className="text-lg font-bold text-foreground">Earnings History</h2>
          {loading ? (
            <p className="py-10 text-center text-sm text-muted-foreground">
              Loading ledger...
            </p>
          ) : sales.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-border bg-muted/30 p-8 text-center text-sm text-muted-foreground">
              No verified paid earnings recorded yet.
            </p>
          ) : (
            <div className="w-full overflow-x-auto rounded-2xl border border-border/70">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/40">
                    <TableHead className="px-4 py-3.5">Order</TableHead>
                    <TableHead className="px-4 py-3.5">Product</TableHead>
                    <TableHead className="px-4 py-3.5">Date</TableHead>
                    <TableHead className="px-4 py-3.5">Gross</TableHead>
                    <TableHead className="px-4 py-3.5">Fee (10%)</TableHead>
                    <TableHead className="px-4 py-3.5 text-right">Net (90%)</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {sales.map((row, idx) => {
                    const gross = Number(row.grossAmount ?? row.price ?? row.amount ?? 0);
                    const fee = Number((gross * 0.1).toFixed(2));
                    const net =
                      typeof row.sellerShare === "number"
                        ? row.sellerShare
                        : Number((gross - fee).toFixed(2));
                    const rawDate = row.purchaseDate || row.createdAt || row.date;
                    return (
                      <TableRow
                        key={`${row.orderId || row._id || idx}-${idx}`}
                        className="align-middle"
                      >
                        <TableCell className="px-4 py-4 font-mono text-xs text-foreground">
                          {row.orderId || row._id || row.id}
                        </TableCell>
                        <TableCell className="px-4 py-4 font-semibold text-foreground">
                          {row.productTitle || row.title || "Digital Asset"}
                        </TableCell>
                        <TableCell className="px-4 py-4 text-xs text-muted-foreground">
                          {rawDate ? new Date(rawDate).toLocaleDateString() : "-"}
                        </TableCell>
                        <TableCell className="px-4 py-4 text-foreground">
                          ${gross.toFixed(2)}
                        </TableCell>
                        <TableCell className="px-4 py-4 text-muted-foreground">
                          ${fee.toFixed(2)}
                        </TableCell>
                        <TableCell className="whitespace-nowrap px-4 py-4 text-right font-semibold text-primary">
                          ${net.toFixed(2)}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </section>
      </div>
    </DashboardPageShell>
  );
}
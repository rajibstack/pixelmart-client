"use client";

import { useEffect, useState } from "react";
import { TrendingUp, AlertCircle } from "lucide-react";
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

export default function SellerSalesPage() {
  const [sales, setSales] = useState([]);
  const [loading, setLoading] = useState(true);
  const [summary, setSummary] = useState({
    totalOrders: 0,
    gmv: 0,
    platformFeeTotal: 0,
    netEarnings: 0,
  });
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadSales() {
      try {
        const res = await fetch(`${API_BASE}/api/seller/sales`, {
          credentials: "include",
          cache: "no-store",
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          throw new Error(data?.message || "Failed to load sales records.");
        }

        const payload = data?.data && typeof data.data === "object" ? data.data : data;
        const paidRows = extractSales(data).filter((row) => {
          const st = String(row.paymentStatus || row.status || "paid").toLowerCase();
          return st === "paid" || st === "completed" || st === "succeeded";
        });

        if (active) {
          setSales(paidRows);
          if (payload?.summary) {
            setSummary({
              totalOrders: Number(payload.summary.totalOrders ?? paidRows.length),
              gmv: Number(payload.summary.gmv ?? 0),
              platformFeeTotal: Number(payload.summary.platformFeeTotal ?? 0),
              netEarnings: Number(payload.summary.netEarnings ?? 0),
            });
          } else {
            const gmv = paidRows.reduce(
              (s, r) => s + Number(r.grossAmount ?? r.price ?? r.amount ?? 0),
              0
            );
            const fee = Number((gmv * 0.1).toFixed(2));
            setSummary({
              totalOrders: paidRows.length,
              gmv: Number(gmv.toFixed(2)),
              platformFeeTotal: fee,
              netEarnings: Number((gmv - fee).toFixed(2)),
            });
          }
          setError("");
        }
      } catch (err) {
        if (active) setError(err?.message || "Could not fetch sales.");
      } finally {
        if (active) setLoading(false);
      }
    }

    loadSales();
    return () => {
      active = false;
    };
  }, []);

  return (
    <DashboardPageShell
      allowedRoles={["seller"]}
      loginNextPath="/dashboard/seller/sales"
      backHref="/dashboard/seller"
      backLabel="Back to Overview"
      loadingText="Loading sales history..."
    >
      <div className="min-w-0 space-y-7">
        <section className="rounded-3xl border border-border bg-card p-6 shadow-xs sm:p-7">
          <Badge variant="secondary" className="font-mono text-[11px] uppercase">
            Seller Ledger
          </Badge>
          <h1 className="mt-2.5 text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
            Sales History
          </h1>
          <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
            Completed orders for your products with 10% platform fee and 90% net creator share.
          </p>
        </section>

        <section className="grid min-w-0 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <div className="min-w-0 rounded-2xl border border-border bg-card p-5 shadow-xs sm:p-6">
            <p className="text-xs font-medium text-muted-foreground">Completed Sales</p>
            <p className="mt-2 truncate text-2xl font-extrabold text-foreground">
              {summary.totalOrders}
            </p>
          </div>
          <div className="min-w-0 rounded-2xl border border-border bg-card p-5 shadow-xs sm:p-6">
            <p className="text-xs font-medium text-muted-foreground">Gross Sale</p>
            <p className="mt-2 truncate text-2xl font-extrabold text-foreground">
              ${summary.gmv.toFixed(2)}
            </p>
          </div>
          <div className="min-w-0 rounded-2xl border border-border bg-card p-5 shadow-xs sm:p-6">
            <p className="text-xs font-medium text-muted-foreground">Commission (10%)</p>
            <p className="mt-2 truncate text-2xl font-extrabold text-foreground">
              ${summary.platformFeeTotal.toFixed(2)}
            </p>
          </div>
          <div className="min-w-0 rounded-2xl border border-border bg-card p-5 shadow-xs sm:p-6">
            <p className="text-xs font-medium text-muted-foreground">Net Earnings (90%)</p>
            <p className="mt-2 truncate text-2xl font-extrabold text-primary">
              ${summary.netEarnings.toFixed(2)}
            </p>
          </div>
        </section>

        {error && (
          <div className="flex items-center gap-2.5 rounded-2xl border border-destructive/30 bg-destructive/10 px-4 py-3.5 text-sm text-destructive">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <section className="min-w-0 rounded-3xl border border-border bg-card p-6 shadow-xs sm:p-7">
          {loading ? (
            <p className="py-10 text-center text-sm text-muted-foreground">
              Loading sales history...
            </p>
          ) : sales.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-muted/30 px-6 py-14 text-center">
              <TrendingUp className="mb-3 h-10 w-10 text-muted-foreground" />
              <p className="text-sm text-muted-foreground">No paid sales recorded yet.</p>
            </div>
          ) : (
            <div className="w-full overflow-x-auto rounded-2xl border border-border/70">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/40">
                    <TableHead className="px-4 py-3.5">Order ID</TableHead>
                    <TableHead className="px-4 py-3.5">Product</TableHead>
                    <TableHead className="px-4 py-3.5">Purchase Date</TableHead>
                    <TableHead className="px-4 py-3.5">Qty</TableHead>
                    <TableHead className="px-4 py-3.5">Gross Sale</TableHead>
                    <TableHead className="px-4 py-3.5">Commission (10%)</TableHead>
                    <TableHead className="px-4 py-3.5 text-right">Net (90%)</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {sales.map((row, idx) => {
                    const qty = Math.max(1, Number(row.quantity ?? 1));
                    const gross = Number(row.grossAmount ?? row.price ?? row.amount ?? 0);
                    const commission =
                      typeof row.platformFee === "number"
                        ? row.platformFee
                        : Number((gross * 0.1).toFixed(2));
                    const net =
                      typeof row.sellerShare === "number"
                        ? row.sellerShare
                        : Number((gross - commission).toFixed(2));
                    const rawDate = row.purchaseDate || row.createdAt || row.date;
                    const formattedDate = rawDate
                      ? new Date(rawDate).toLocaleDateString()
                      : "-";
                    const rowKey = `${row.orderId || row._id || row.id || "sale"}-${row.productId || idx}`;

                    return (
                      <TableRow key={rowKey} className="align-middle">
                        <TableCell className="px-4 py-4 font-mono text-xs text-foreground">
                          {row.orderId || row._id || row.id}
                        </TableCell>
                        <TableCell className="px-4 py-4 font-semibold text-foreground">
                          {row.productTitle || row.title || "Digital Asset"}
                        </TableCell>
                        <TableCell className="px-4 py-4 text-xs text-muted-foreground">
                          {formattedDate}
                        </TableCell>
                        <TableCell className="px-4 py-4 text-foreground">{qty}</TableCell>
                        <TableCell className="px-4 py-4 text-foreground">
                          ${gross.toFixed(2)}
                        </TableCell>
                        <TableCell className="px-4 py-4 text-muted-foreground">
                          ${commission.toFixed(2)}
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
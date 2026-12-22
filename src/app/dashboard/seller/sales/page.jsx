"use client";

import { useEffect, useState } from "react";
import { TrendingUp, AlertCircle } from "lucide-react";
import { DashboardPageShell } from "@/components/layout/DashboardPageShell";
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

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

function extractSales(payload) {
  if (Array.isArray(payload?.sales)) return payload.sales;
  if (Array.isArray(payload?.data?.sales)) return payload.data.sales;
  if (Array.isArray(payload?.data)) return payload.data;
  return [];
}

export default function SellerSalesPage() {
  const [sales, setSales] = useState([]);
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
        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          throw new Error(err?.message || "Failed to load sales records.");
        }

        const data = await res.json();
        const payload = data?.data && typeof data.data === "object" ? data.data : data;
        const rows = extractSales(data);
        if (active) {
          setSales(rows);
          if (payload?.summary) {
            setSummary({
              totalOrders: Number(payload.summary.totalOrders ?? rows.length),
              gmv: Number(payload.summary.gmv ?? 0),
              platformFeeTotal: Number(payload.summary.platformFeeTotal ?? 0),
              netEarnings: Number(payload.summary.netEarnings ?? 0),
            });
          } else {
            const gmv = rows.reduce((s, r) => s + Number(r.price ?? r.amount ?? 0), 0);
            const fee = Number((gmv * 0.1).toFixed(2));
            setSummary({
              totalOrders: rows.length,
              gmv: Number(gmv.toFixed(2)),
              platformFeeTotal: fee,
              netEarnings: Number((gmv - fee).toFixed(2)),
            });
          }
        }
      } catch (err) {
        if (active) setError(err?.message || "Could not fetch sales.");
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
      <section className="rounded-3xl border border-border bg-card p-6 shadow-xs">
        <Badge variant="secondary" className="font-mono text-[11px] uppercase">
          Seller Ledger
        </Badge>
        <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
          Sales History
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Completed orders and 90% net creator share after 10% platform commission.
        </p>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-border bg-card p-5 shadow-xs">
          <p className="text-xs font-medium text-muted-foreground">Completed Sales</p>
          <p className="mt-1 text-2xl font-extrabold text-foreground">{summary.totalOrders}</p>
        </div>
        <div className="rounded-2xl border border-border bg-card p-5 shadow-xs">
          <p className="text-xs font-medium text-muted-foreground">Gross GMV</p>
          <p className="mt-1 text-2xl font-extrabold text-foreground">${summary.gmv.toFixed(2)}</p>
        </div>
        <div className="rounded-2xl border border-border bg-card p-5 shadow-xs">
          <p className="text-xs font-medium text-muted-foreground">Platform Fee (10%)</p>
          <p className="mt-1 text-2xl font-extrabold text-foreground">
            ${summary.platformFeeTotal.toFixed(2)}
          </p>
        </div>
        <div className="rounded-2xl border border-border bg-card p-5 shadow-xs">
          <p className="text-xs font-medium text-muted-foreground">Net Earnings (90%)</p>
          <p className="mt-1 text-2xl font-extrabold text-primary">
            ${summary.netEarnings.toFixed(2)}
          </p>
        </div>
      </section>

      {error && (
        <div className="flex items-center gap-2.5 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <section className="rounded-2xl border border-border bg-card p-6 shadow-xs">
        {sales.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-muted/30 px-6 py-14 text-center">
            <TrendingUp className="mb-3 h-10 w-10 text-muted-foreground" />
            <p className="text-sm text-muted-foreground">No paid sales recorded yet.</p>
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Order</TableHead>
                <TableHead>Product</TableHead>
                <TableHead>Gross</TableHead>
                <TableHead>Net (90%)</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sales.map((row, idx) => {
                const gross = Number(row.price ?? row.amount ?? 0);
                const net =
                  typeof row.sellerShare === "number"
                    ? row.sellerShare
                    : Number((gross * 0.9).toFixed(2));
                const rowKey = `${row.orderId || row._id || row.id || "sale"}-${row.productId || idx}`;
                return (
                  <TableRow key={rowKey}>
                    <TableCell className="font-mono text-xs">
                      {row.orderId || row._id || row.id}
                    </TableCell>
                    <TableCell className="font-semibold text-foreground">
                      {row.productTitle || row.title}
                    </TableCell>
                    <TableCell>${gross.toFixed(2)}</TableCell>
                    <TableCell className="font-semibold text-foreground">
                      ${net.toFixed(2)}
                    </TableCell>
                    <TableCell>
                      <Badge variant="default">{row.paymentStatus || "paid"}</Badge>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        )}
      </section>
    </DashboardPageShell>
  );
}
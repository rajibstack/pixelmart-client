"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, TrendingUp, AlertCircle } from "lucide-react";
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

export default function SellerSalesPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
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
        const session = await authClient.getSession();
        if (!active) return;

        const currentUser = session?.data?.user || null;
        if (!currentUser) {
          router.replace("/login?next=/dashboard/seller/sales");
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

        const res = await fetch(`${API_BASE}/api/seller/sales`, {
          credentials: "include",
          cache: "no-store",
        });
        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          throw new Error(err?.message || "Failed to load sales records.");
        }

        const data = await res.json();
        const rows = Array.isArray(data?.sales) ? data.sales : [];
        if (active) {
          setSales(rows);
          if (data?.summary) {
            setSummary({
              totalOrders: Number(data.summary.totalOrders ?? rows.length),
              gmv: Number(data.summary.gmv ?? 0),
              platformFeeTotal: Number(data.summary.platformFeeTotal ?? 0),
              netEarnings: Number(data.summary.netEarnings ?? 0),
            });
          } else {
            const gmv = rows.reduce(
              (s, r) => s + Number(r.price ?? r.amount ?? 0),
              0
            );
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
      } finally {
        if (active) setLoading(false);
      }
    }

    loadSales();
    return () => {
      active = false;
    };
  }, [router]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-muted/30 text-sm text-muted-foreground">
        Loading sales history...
      </div>
    );
  }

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
            <p className="mt-1 text-2xl font-extrabold text-foreground">
              {summary.totalOrders}
            </p>
          </div>
          <div className="rounded-2xl border border-border bg-card p-5 shadow-xs">
            <p className="text-xs font-medium text-muted-foreground">Gross GMV</p>
            <p className="mt-1 text-2xl font-extrabold text-foreground">
              ${summary.gmv.toFixed(2)}
            </p>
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
      </main>
    </div>
  );
}
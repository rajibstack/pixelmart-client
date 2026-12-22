"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  DollarSign,
  Package,
  Plus,
  ShoppingBag,
  Star,
  ArrowUpRight,
  AlertCircle,
} from "lucide-react";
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

export default function SellerDashboardOverviewPage() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [stats, setStats] = useState({
    totalProducts: 0,
    approvedProducts: 0,
    totalSales: 0,
    estimatedEarnings: 0,
    averageRating: 0,
  });
  const [recentSales, setRecentSales] = useState([]);

  useEffect(() => {
    let active = true;

    async function loadOverview() {
      try {
        const [dashboardRes, salesRes] = await Promise.all([
          fetch(`${API_BASE}/api/seller/dashboard`, {
            credentials: "include",
            cache: "no-store",
          }),
          fetch(`${API_BASE}/api/seller/sales`, {
            credentials: "include",
            cache: "no-store",
          }),
        ]);

        if (!active) return;

        if (dashboardRes.ok) {
          const data = await dashboardRes.json();
          const payload = data?.data && typeof data.data === "object" ? data.data : data;
          if (payload?.stats) {
            setStats((prev) => ({ ...prev, ...payload.stats }));
          }
        }

        if (salesRes.ok) {
          const data = await salesRes.json();
          const rows = extractSales(data);
          setRecentSales(rows.slice(0, 5));
        }
      } catch (err) {
        if (active) {
          setError(err?.message || "Could not load seller overview.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadOverview();
    return () => {
      active = false;
    };
  }, []);

  return (
    <DashboardPageShell
      allowedRoles={["seller"]}
      loginNextPath="/dashboard/seller"
      backHref="/"
      backLabel="Back to Store"
      loadingText="Loading seller dashboard..."
    >
      {(user) => (
        <>
          <section className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-border bg-card p-6 shadow-xs">
            <div>
              <Badge variant="secondary" className="font-mono text-[11px] uppercase">
                Creator Studio
              </Badge>
              <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
                Welcome back,{" "}
                <span className="bg-[image:var(--brand-gradient)] bg-clip-text text-transparent">
                  {user?.name || "Seller"}
                </span>
              </h1>
              <p className="mt-1 text-sm text-muted-foreground">
                Overview of your listings, net earnings, and recent buyer orders.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <Link href="/dashboard/seller/sales">
                <Button variant="secondary" className="h-10 px-4 text-xs">
                  Sales History
                  <ArrowUpRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="/dashboard/seller/products/add">
                <Button className="h-10 px-4 text-xs">
                  <Plus className="h-4 w-4" />
                  Add Product
                </Button>
              </Link>
            </div>
          </section>

          {error && (
            <div className="flex items-center gap-2.5 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-2xl border border-border bg-card p-5 shadow-xs">
              <div className="flex items-center justify-between pb-2">
                <span className="text-xs font-medium text-muted-foreground">Products</span>
                <Package className="h-4 w-4 text-primary" />
              </div>
              <p className="text-2xl font-extrabold text-foreground">
                {stats.totalProducts}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                {stats.approvedProducts} approved
              </p>
            </div>

            <div className="rounded-2xl border border-border bg-card p-5 shadow-xs">
              <div className="flex items-center justify-between pb-2">
                <span className="text-xs font-medium text-muted-foreground">Total Sales</span>
                <ShoppingBag className="h-4 w-4 text-primary" />
              </div>
              <p className="text-2xl font-extrabold text-foreground">{stats.totalSales}</p>
            </div>

            <div className="rounded-2xl border border-border bg-card p-5 shadow-xs">
              <div className="flex items-center justify-between pb-2">
                <span className="text-xs font-medium text-muted-foreground">Net Earnings</span>
                <DollarSign className="h-4 w-4 text-primary" />
              </div>
              <p className="text-2xl font-extrabold text-foreground">
                ${Number(stats.estimatedEarnings || 0).toFixed(2)}
              </p>
            </div>

            <div className="rounded-2xl border border-border bg-card p-5 shadow-xs">
              <div className="flex items-center justify-between pb-2">
                <span className="text-xs font-medium text-muted-foreground">Avg. Rating</span>
                <Star className="h-4 w-4 text-primary" />
              </div>
              <p className="text-2xl font-extrabold text-foreground">
                {Number(stats.averageRating || 0).toFixed(1)}
              </p>
            </div>
          </section>

          <section className="rounded-2xl border border-border bg-card p-6 shadow-xs">
            <div className="mb-4 flex items-center justify-between gap-4">
              <h2 className="text-lg font-bold text-foreground">Recent Sales</h2>
              <Link href="/dashboard/seller/sales">
                <Button variant="secondary" className="h-9 px-3.5 text-xs">
                  View All
                </Button>
              </Link>
            </div>

            {loading ? (
              <p className="py-8 text-center text-sm text-muted-foreground">
                Loading recent sales...
              </p>
            ) : recentSales.length === 0 ? (
              <p className="rounded-xl border border-dashed border-border bg-muted/30 p-8 text-center text-sm text-muted-foreground">
                No recent sales yet.
              </p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Order</TableHead>
                    <TableHead>Product</TableHead>
                    <TableHead>Net (90%)</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {recentSales.map((row, idx) => {
                    const gross = Number(row.price ?? row.amount ?? 0);
                    const net =
                      typeof row.sellerShare === "number"
                        ? row.sellerShare
                        : Number((gross * 0.9).toFixed(2));
                    const key = `${row.orderId || row._id || row.id || "sale"}-${row.productId || idx}`;
                    return (
                      <TableRow key={key}>
                        <TableCell className="font-mono text-xs">
                          {row.orderId || row._id || row.id}
                        </TableCell>
                        <TableCell className="font-semibold text-foreground">
                          {row.productTitle || row.title}
                        </TableCell>
                        <TableCell className="font-semibold text-foreground">
                          ${net.toFixed(2)}
                        </TableCell>
                        <TableCell>
                          <Badge>{row.paymentStatus || "paid"}</Badge>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            )}
          </section>
        </>
      )}
    </DashboardPageShell>
  );
}
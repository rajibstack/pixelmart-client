"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ShieldCheck,
  Users,
  Store,
  ShoppingBag,
  Package,
  Clock,
  DollarSign,
  TicketPercent,
  ArrowUpRight,
  AlertCircle,
} from "lucide-react";
import { DashboardPageShell } from "@/components/layout/DashboardPageShell";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

const API_BASE = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000").replace(
  /\/+$/,
  ""
);

function extractList(payload, key) {
  if (Array.isArray(payload?.[key])) return payload[key];
  if (Array.isArray(payload?.data?.[key])) return payload.data[key];
  if (Array.isArray(payload?.data)) return payload.data;
  return [];
}

function monthKey(rawDate) {
  if (!rawDate) return null;
  const d = new Date(rawDate);
  if (Number.isNaN(d.getTime())) return null;
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

export default function AdminDashboardPage() {
  const [overview, setOverview] = useState(null);
  const [users, setUsers] = useState([]);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [sellerApps, setSellerApps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadData = useCallback(async (signal) => {
    const fetchOpts = { credentials: "include", cache: "no-store", signal };
    const [ovRes, usersRes, prodsRes, ordersRes, appsRes] = await Promise.all([
      fetch(`${API_BASE}/api/admin/overview`, fetchOpts).catch(() => null),
      fetch(`${API_BASE}/api/admin/users`, fetchOpts).catch(() => null),
      fetch(`${API_BASE}/api/admin/products`, fetchOpts).catch(() => null),
      fetch(`${API_BASE}/api/admin/orders`, fetchOpts).catch(() => null),
      fetch(`${API_BASE}/api/admin/seller-applications`, fetchOpts).catch(() => null),
    ]);

    if (signal?.aborted) return;

    if (ovRes?.ok) {
      const json = await ovRes.json().catch(() => ({}));
      setOverview(json?.data && typeof json.data === "object" ? json.data : json);
    }
    if (usersRes?.ok) {
      setUsers(extractList(await usersRes.json().catch(() => ({})), "users"));
    }
    if (prodsRes?.ok) {
      setProducts(extractList(await prodsRes.json().catch(() => ({})), "products"));
    }
    if (ordersRes?.ok) {
      setOrders(extractList(await ordersRes.json().catch(() => ({})), "orders"));
    }
    if (appsRes?.ok) {
      setSellerApps(extractList(await appsRes.json().catch(() => ({})), "applications"));
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    loadData(controller.signal)
      .catch(() => {
        if (active && !controller.signal.aborted) {
          setError("Could not load admin overview records.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [loadData]);

  const metrics = useMemo(() => {
    const totalUsers = users.length > 0 ? users.length : Number(overview?.totalUsers ?? 0);
    const totalSellers =
      users.length > 0
        ? users.filter((u) => String(u.role || "").toLowerCase() === "seller").length
        : Number(overview?.totalSellers ?? 0);
    const totalBuyers =
      users.length > 0
        ? users.filter((u) => String(u.role || "buyer").toLowerCase() === "buyer").length
        : Number(overview?.totalBuyers ?? 0);

    const totalProducts =
      products.length > 0 ? products.length : Number(overview?.totalProducts ?? 0);
    const pendingProducts = products.filter(
      (p) => String(p.status || "Pending").toLowerCase() === "pending"
    ).length;
    const pendingApps = sellerApps.filter(
      (a) => String(a.status || "Pending").toLowerCase() === "pending"
    ).length;
    const pendingApprovals =
      pendingProducts + pendingApps > 0
        ? pendingProducts + pendingApps
        : Number(overview?.pendingProducts ?? 0) + Number(overview?.pendingSellers ?? 0);

    const paidOrders = orders.filter((o) => {
      const st = String(o.status || o.paymentStatus || "").toLowerCase();
      return st === "paid" || st === "completed" || st === "succeeded";
    });
    const totalOrders = orders.length > 0 ? orders.length : Number(overview?.totalOrders ?? 0);
    const grossRevenue =
      paidOrders.length > 0
        ? paidOrders.reduce((sum, o) => sum + Number(o.totalAmount ?? o.amount ?? 0), 0)
        : Number(overview?.gmv ?? 0);

    const revMap = new Map();
    for (const o of paidOrders) {
      const key = monthKey(o.createdAt || o.orderDate || o.date) || "Current";
      const prev = revMap.get(key) || { month: key, orders: 0, revenue: 0 };
      revMap.set(key, {
        month: key,
        orders: prev.orders + 1,
        revenue: prev.revenue + Number(o.totalAmount ?? o.amount ?? 0),
      });
    }
    const monthlyRevenue = Array.from(revMap.values()).sort((a, b) =>
      a.month.localeCompare(b.month)
    );

    const regMap = new Map();
    for (const u of users) {
      const key = monthKey(u.createdAt || u.registeredAt || u.date) || "Current";
      regMap.set(key, (regMap.get(key) || 0) + 1);
    }
    const userRegistrations = Array.from(regMap.entries())
      .map(([month, count]) => ({ month, count }))
      .sort((a, b) => a.month.localeCompare(b.month));

    const catMap = new Map();
    for (const p of products) {
      const cat = p.category || "Uncategorized";
      catMap.set(cat, (catMap.get(cat) || 0) + 1);
    }
    const categoryDistribution = Array.from(catMap.entries())
      .map(([category, count]) => ({ category, count }))
      .sort((a, b) => b.count - a.count);

    return {
      totalUsers,
      totalSellers,
      totalBuyers,
      totalProducts,
      pendingApprovals,
      totalOrders,
      grossRevenue,
      monthlyRevenue,
      userRegistrations,
      categoryDistribution,
    };
  }, [overview, users, products, orders, sellerApps]);

  const maxRev = Math.max(1, ...metrics.monthlyRevenue.map((m) => m.revenue));
  const maxReg = Math.max(1, ...metrics.userRegistrations.map((m) => m.count));
  const maxCat = Math.max(1, ...metrics.categoryDistribution.map((c) => c.count));

  const kpis = [
    { label: "Total Users", value: metrics.totalUsers, icon: Users, href: "/dashboard/admin/users" },
    { label: "Total Sellers", value: metrics.totalSellers, icon: Store, href: "/dashboard/admin/sellers" },
    { label: "Total Buyers", value: metrics.totalBuyers, icon: ShieldCheck, href: "/dashboard/admin/users" },
    { label: "Total Products", value: metrics.totalProducts, icon: Package, href: "/dashboard/admin/products" },
    { label: "Pending Approvals", value: metrics.pendingApprovals, icon: Clock, href: "/dashboard/admin/products" },
    { label: "Total Orders", value: metrics.totalOrders, icon: ShoppingBag, href: "/dashboard/admin/orders" },
    {
      label: "Gross Revenue",
      value: `$${metrics.grossRevenue.toFixed(2)}`,
      icon: DollarSign,
      href: "/dashboard/admin/payments",
    },
  ];

  return (
    <DashboardPageShell
      allowedRoles={["admin"]}
      loginNextPath="/dashboard/admin"
      loadingText="Verifying admin privileges..."
    >
      <div className="min-w-0 space-y-7">
        <section className="flex flex-wrap items-center justify-between gap-5 rounded-3xl border border-border bg-card p-6 shadow-xs sm:p-7">
          <div className="min-w-0 space-y-1.5">
            <Badge variant="secondary" className="font-mono text-[11px] uppercase">
              Admin Control Center
            </Badge>
            <h1 className="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
              Platform{" "}
              <span className="bg-[image:var(--brand-gradient)] bg-clip-text text-transparent">
                Analytics &amp; Governance
              </span>
            </h1>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Live metrics computed from users, seller applications, products, orders, and payments.
            </p>
          </div>

          <Link href="/dashboard/admin/coupons" className="shrink-0">
            <Button variant="secondary" className="h-10 gap-2 rounded-xl px-4">
              <TicketPercent className="h-4 w-4 text-primary" />
              <span>Manage Coupons</span>
              <ArrowUpRight className="h-4 w-4" />
            </Button>
          </Link>
        </section>

        {error && (
          <div className="flex items-center gap-2.5 rounded-2xl border border-destructive/30 bg-destructive/10 px-4 py-3.5 text-sm text-destructive">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <section className="grid min-w-0 gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {kpis.map((card) => {
            const Icon = card.icon;
            return (
              <Link
                key={card.label}
                href={card.href}
                className="group min-w-0 rounded-2xl border border-border bg-card p-5 shadow-xs transition hover:border-primary"
              >
                <div className="flex items-center justify-between gap-2 pb-3">
                  <span className="truncate text-xs font-medium text-muted-foreground">
                    {card.label}
                  </span>
                  <Icon className="h-4 w-4 shrink-0 text-primary" />
                </div>
                <div className="flex items-end justify-between gap-2">
                  <p className="truncate text-2xl font-extrabold text-foreground">
                    {card.value}
                  </p>
                  <ArrowUpRight className="h-4 w-4 shrink-0 text-muted-foreground transition group-hover:text-primary" />
                </div>
              </Link>
            );
          })}
        </section>

        <section className="grid min-w-0 gap-6 lg:grid-cols-3">
          <div className="min-w-0 rounded-2xl border border-border bg-card p-6 shadow-xs">
            <h2 className="mb-4 text-base font-bold text-foreground">
              Monthly Sales &amp; Revenue
            </h2>
            {loading ? (
              <p className="py-8 text-center text-sm text-muted-foreground">Loading...</p>
            ) : metrics.monthlyRevenue.length === 0 ? (
              <p className="text-sm text-muted-foreground">No verified paid orders yet.</p>
            ) : (
              <div className="space-y-3.5">
                {metrics.monthlyRevenue.map((row) => (
                  <div key={row.month} className="space-y-1.5">
                    <div className="flex justify-between gap-2 text-xs">
                      <span className="font-mono font-semibold">{row.month}</span>
                      <span className="truncate text-muted-foreground">
                        {row.orders} orders · ${row.revenue.toFixed(2)}
                      </span>
                    </div>
                    <div className="h-2.5 overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full rounded-full bg-primary"
                        style={{
                          width: `${Math.max(5, Math.round((row.revenue / maxRev) * 100))}%`,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="min-w-0 rounded-2xl border border-border bg-card p-6 shadow-xs">
            <h2 className="mb-4 text-base font-bold text-foreground">User Registrations</h2>
            {loading ? (
              <p className="py-8 text-center text-sm text-muted-foreground">Loading...</p>
            ) : metrics.userRegistrations.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No registration timestamps available.
              </p>
            ) : (
              <div className="space-y-3.5">
                {metrics.userRegistrations.map((row) => (
                  <div key={row.month} className="space-y-1.5">
                    <div className="flex justify-between gap-2 text-xs">
                      <span className="font-mono font-semibold">{row.month}</span>
                      <span className="text-muted-foreground">{row.count} users</span>
                    </div>
                    <div className="h-2.5 overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full rounded-full bg-emerald-600"
                        style={{
                          width: `${Math.max(5, Math.round((row.count / maxReg) * 100))}%`,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="min-w-0 rounded-2xl border border-border bg-card p-6 shadow-xs">
            <h2 className="mb-4 text-base font-bold text-foreground">
              Category Distribution
            </h2>
            {loading ? (
              <p className="py-8 text-center text-sm text-muted-foreground">Loading...</p>
            ) : metrics.categoryDistribution.length === 0 ? (
              <p className="text-sm text-muted-foreground">No products in database yet.</p>
            ) : (
              <div className="space-y-3.5">
                {metrics.categoryDistribution.map((row) => (
                  <div key={row.category} className="space-y-1.5">
                    <div className="flex justify-between gap-2 text-xs">
                      <span className="truncate font-medium text-foreground">
                        {row.category}
                      </span>
                      <span className="shrink-0 font-mono text-muted-foreground">
                        {row.count}
                      </span>
                    </div>
                    <div className="h-2.5 overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full rounded-full bg-indigo-600"
                        style={{
                          width: `${Math.max(5, Math.round((row.count / maxCat) * 100))}%`,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      </div>
    </DashboardPageShell>
  );
}

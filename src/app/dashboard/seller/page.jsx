"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Package,
  Plus,
  DollarSign,
  TrendingUp,
  Star,
  BarChart3,
  MessageSquare,
  User,
  LogOut,
  ArrowUpRight,
  AlertCircle,
} from "lucide-react";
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

const sellerNav = [
  { href: "/dashboard/seller", label: "Overview", icon: LayoutDashboard },
  { href: "/dashboard/seller/products", label: "My Products", icon: Package },
  { href: "/dashboard/seller/products/add", label: "Add Product", icon: Plus },
  { href: "/dashboard/seller/sales", label: "Sales", icon: TrendingUp },
  { href: "/dashboard/seller/earnings", label: "Earnings", icon: DollarSign },
  { href: "/dashboard/seller/reviews", label: "Reviews", icon: MessageSquare },
  { href: "/dashboard/seller/profile", label: "Profile", icon: User },
];

export default function SellerDashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [stats, setStats] = useState({
    totalProducts: 0,
    approvedProducts: 0,
    pendingProducts: 0,
    rejectedProducts: 0,
    totalSales: 0,
    estimatedEarnings: 0,
    averageRating: 0,
  });
  const [monthlySeries, setMonthlySeries] = useState([]);
  const [topProducts, setTopProducts] = useState([]);

  useEffect(() => {
    let active = true;

    async function loadSellerDashboard() {
      try {
        const session = await authClient.getSession();
        if (!active) return;

        const currentUser = session?.data?.user || null;
        if (!currentUser) {
          router.replace("/login?next=/dashboard/seller");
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

        setUser(currentUser);

        const res = await fetch(`${API_BASE}/api/seller/dashboard`, {
          credentials: "include",
        });

        if (!res.ok) {
          const errData = await res.json().catch(() => ({}));
          throw new Error(errData?.message || "Failed to load seller analytics.");
        }

        const data = await res.json();
        if (!active) return;

        if (data?.stats) {
          setStats({
            totalProducts: data.stats.totalProducts ?? 0,
            approvedProducts: data.stats.approvedProducts ?? 0,
            pendingProducts: data.stats.pendingProducts ?? 0,
            rejectedProducts: data.stats.rejectedProducts ?? 0,
            totalSales: data.stats.totalSales ?? 0,
            estimatedEarnings: data.stats.estimatedEarnings ?? 0,
            averageRating: data.stats.averageRating ?? 0,
          });
        }

        if (Array.isArray(data?.monthlySeries)) {
          setMonthlySeries(data.monthlySeries);
        }

        if (Array.isArray(data?.topProducts)) {
          setTopProducts(data.topProducts);
        }
      } catch (err) {
        if (active) {
          setError(err?.message || "Could not fetch live seller statistics.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadSellerDashboard();
    return () => {
      active = false;
    };
  }, [router]);

  async function handleSignOut() {
    await authClient.signOut();
    router.replace("/login");
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-muted/30 text-sm text-muted-foreground">
        Loading seller dashboard...
      </div>
    );
  }

  const maxEarnings = Math.max(
    1,
    ...monthlySeries.map((item) => Number(item.earnings || 0))
  );

  const metricCards = [
    {
      label: "Total Products",
      value: String(stats.totalProducts),
      meta: `${stats.approvedProducts} approved · ${stats.pendingProducts} pending`,
      icon: Package,
    },
    {
      label: "Total Sales",
      value: String(stats.totalSales),
      meta: `${stats.rejectedProducts} rejected listings`,
      icon: TrendingUp,
    },
    {
      label: "Estimated Earnings (90%)",
      value: `$${Number(stats.estimatedEarnings || 0).toFixed(2)}`,
      meta: "After 10% platform commission",
      icon: DollarSign,
    },
    {
      label: "Average Rating",
      value: Number(stats.averageRating || 0).toFixed(1),
      meta: "Verified buyer reviews",
      icon: Star,
    },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-muted/30 text-foreground">
      <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-6">
            <Logo />
            <nav className="hidden items-center gap-1 md:flex" aria-label="Seller top nav">
              <Link
                href="/catalog"
                className="rounded-lg px-3 py-1.5 text-sm font-medium text-muted-foreground transition hover:bg-muted hover:text-foreground"
              >
                Catalog
              </Link>
              <Link
                href="/dashboard/seller/products/add"
                className="rounded-lg px-3 py-1.5 text-sm font-medium text-muted-foreground transition hover:bg-muted hover:text-foreground"
              >
                Add Product
              </Link>
              <Link
                href="/dashboard/seller/earnings"
                className="rounded-lg px-3 py-1.5 text-sm font-medium text-muted-foreground transition hover:bg-muted hover:text-foreground"
              >
                Earnings
              </Link>
            </nav>
          </div>

          <div className="flex items-center gap-2">
            <Link href="/dashboard/seller/products/add">
              <Button className="h-9 px-3.5 text-xs">
                <Plus className="h-4 w-4" />
                Add Product
              </Button>
            </Link>
            <Button variant="ghost" onClick={handleSignOut} className="h-9 px-3">
              <LogOut className="h-4 w-4" />
              <span className="hidden sm:inline">Logout</span>
            </Button>
          </div>
        </div>
      </header>

      <div className="mx-auto flex w-full max-w-7xl flex-1 gap-6 px-4 py-8 sm:px-6 lg:px-8">
        <aside className="hidden w-64 shrink-0 flex-col justify-between rounded-2xl border border-border bg-card p-4 shadow-xs lg:flex">
          <div className="space-y-4">
            <div className="flex items-center gap-3 rounded-xl border border-border bg-muted/40 p-3">
              {user?.image ? (
                <img
                  src={user.image}
                  alt={user.name || "Seller"}
                  className="h-10 w-10 rounded-full object-cover"
                />
              ) : (
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-accent text-primary">
                  <User className="h-5 w-5" />
                </div>
              )}
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-foreground">
                  {user?.name || "Seller"}
                </p>
                <p className="truncate text-xs text-muted-foreground">
                  {user?.email || ""}
                </p>
              </div>
            </div>

            <nav className="space-y-1 text-sm" aria-label="Seller sidebar">
              {sellerNav.map((item) => {
                const Icon = item.icon;
                const active = item.href === "/dashboard/seller";
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex items-center gap-2.5 rounded-xl px-3 py-2 transition ${
                      active
                        ? "bg-accent font-medium text-foreground"
                        : "text-muted-foreground hover:bg-muted hover:text-foreground"
                    }`}
                  >
                    <Icon className={`h-4 w-4 ${active ? "text-primary" : ""}`} />
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>

          <Link href="/dashboard/seller/products">
            <Button variant="secondary" className="h-10 w-full">
              Manage Listings
              <ArrowUpRight className="h-4 w-4" />
            </Button>
          </Link>
        </aside>

        <main className="flex min-w-0 flex-1 flex-col gap-6">
          <section className="flex flex-col justify-between gap-4 rounded-3xl border border-border bg-card p-6 shadow-xs sm:flex-row sm:items-center">
            <div className="space-y-1">
              <Badge variant="secondary" className="font-mono text-[11px] uppercase">
                Seller Studio
              </Badge>
              <h1 className="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
                Creator Overview,{" "}
                <span className="bg-[image:var(--brand-gradient)] bg-clip-text text-transparent">
                  {user?.name || "Seller"}
                </span>
              </h1>
              <p className="text-sm text-muted-foreground">
                Live approval counts, monthly earnings chart, and best-selling assets.
              </p>
            </div>

            <Link href="/dashboard/seller/products/add">
              <Button className="h-10 px-4">
                <Plus className="h-4 w-4" />
                Submit New Product
              </Button>
            </Link>
          </section>

          {error && (
            <div className="flex items-center gap-2.5 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {metricCards.map((card) => {
              const Icon = card.icon;
              return (
                <div
                  key={card.label}
                  className="rounded-2xl border border-border bg-card p-5 shadow-xs"
                >
                  <div className="flex items-center justify-between pb-2">
                    <h2 className="text-xs font-medium text-muted-foreground">
                      {card.label}
                    </h2>
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent text-primary">
                      <Icon className="h-4 w-4" />
                    </span>
                  </div>
                  <p className="text-2xl font-extrabold tracking-tight text-foreground">
                    {card.value}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">{card.meta}</p>
                </div>
              );
            })}
          </section>

          <section className="rounded-2xl border border-border bg-card p-6 shadow-xs">
            <div className="mb-5 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <BarChart3 className="h-5 w-5 text-primary" />
                <div>
                  <h2 className="text-lg font-bold text-foreground">
                    Monthly Sales & Earnings
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    Aggregated from paid orders for your published products.
                  </p>
                </div>
              </div>
            </div>

            {monthlySeries.length === 0 ? (
              <div className="rounded-xl border border-dashed border-border bg-muted/30 px-4 py-10 text-center text-sm text-muted-foreground">
                No monthly sales records returned yet from the backend aggregation API.
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-6">
                {monthlySeries.map((entry) => {
                  const value = Number(entry.earnings || 0);
                  const heightPercent = Math.max(8, Math.round((value / maxEarnings) * 100));
                  return (
                    <div key={entry.month} className="flex flex-col items-center gap-2">
                      <span className="font-mono text-xs font-semibold text-foreground">
                        ${value}
                      </span>
                      <div className="flex h-36 w-full items-end rounded-xl bg-muted/60 p-1.5">
                        <div
                          style={{ height: `${heightPercent}%` }}
                          className="w-full rounded-lg bg-[image:var(--brand-gradient)] transition-all"
                        />
                      </div>
                      <span className="font-mono text-xs text-muted-foreground">
                        {entry.month}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          <section className="rounded-2xl border border-border bg-card p-6 shadow-xs">
            <div className="mb-4 flex items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold text-foreground">
                  Best-Selling Products
                </h2>
                <p className="text-sm text-muted-foreground">
                  Ranked by verified sales from your catalog.
                </p>
              </div>
              <Link href="/dashboard/seller/products">
                <Button variant="secondary" className="h-9 px-3.5 text-xs">
                  View All Products
                </Button>
              </Link>
            </div>

            {topProducts.length === 0 ? (
              <div className="rounded-xl border border-dashed border-border bg-muted/30 px-4 py-8 text-center text-sm text-muted-foreground">
                No product sales data available yet.
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Product</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Sales</TableHead>
                    <TableHead>Rating</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {topProducts.map((item) => (
                    <TableRow key={item._id || item.title}>
                      <TableCell className="font-semibold text-foreground">
                        {item.title}
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {item.category}
                      </TableCell>
                      <TableCell className="font-medium text-foreground">
                        {item.totalSales ?? 0}
                      </TableCell>
                      <TableCell className="text-foreground">
                        {Number(item.rating || 0).toFixed(1)}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={item.status === "Approved" ? "default" : "secondary"}
                        >
                          {item.status || "Pending"}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </section>
        </main>
      </div>
    </div>
  );
}
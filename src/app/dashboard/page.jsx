"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  LayoutDashboard,
  ShoppingBag,
  Heart,
  Download,
  KeyRound,
  Package,
  Plus,
  DollarSign,
  TrendingUp,
  LogOut,
  Settings,
  ArrowUpRight,
  Copy,
  Check,
  Sparkles,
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

const buyerStats = [
  { label: "Purchased Assets", value: "12", meta: "+2 this month", icon: ShoppingBag },
  { label: "Active Licenses", value: "10", meta: "Commercial & Personal", icon: KeyRound },
  { label: "Saved Wishlist", value: "8", meta: "3 on sale now", icon: Heart },
  { label: "Total Spent", value: "$348", meta: "Lifetime orders", icon: DollarSign },
];

const sellerStats = [
  { label: "Total Revenue", value: "$4,820", meta: "+18% vs last month", icon: DollarSign },
  { label: "Published Assets", value: "14", meta: "2 pending review", icon: Package },
  { label: "Total Sales", value: "196", meta: "+24 this week", icon: TrendingUp },
  { label: "Payout Balance", value: "$1,240", meta: "Stripe connected", icon: Sparkles },
];

const recentPurchases = [
  {
    id: "ORD-9041",
    name: "SaaS Analytics UI Kit",
    category: "UI Kit",
    license: "Commercial",
    licenseKey: "PM-SAAS-8842-K9Q1",
    price: "$49",
    date: "Dec 18, 2026",
    status: "Paid",
  },
  {
    id: "ORD-9034",
    name: "Next.js App Router Starter",
    category: "Template",
    license: "Extended",
    licenseKey: "PM-NEXT-4410-V2M7",
    price: "$79",
    date: "Dec 12, 2026",
    status: "Paid",
  },
  {
    id: "ORD-9018",
    name: "Minimal Vector Icon Pack",
    category: "Icons",
    license: "Personal",
    licenseKey: "PM-ICON-2091-R5X3",
    price: "$19",
    date: "Dec 04, 2026",
    status: "Paid",
  },
];

const sellerProducts = [
  {
    id: "PRD-301",
    name: "Fintech Dashboard Kit",
    category: "UI Kit",
    price: "$59",
    sales: 84,
    revenue: "$4,956",
    status: "Published",
  },
  {
    id: "PRD-294",
    name: "E-Commerce Next.js Store",
    category: "Template",
    price: "$69",
    sales: 62,
    revenue: "$4,278",
    status: "Published",
  },
  {
    id: "PRD-288",
    name: "3D Gradient Shape Pack",
    category: "Graphics",
    price: "$29",
    sales: 50,
    revenue: "$1,450",
    status: "Review",
  },
];

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [viewRole, setViewRole] = useState("buyer");
  const [copiedKey, setCopiedKey] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function loadSession() {
      try {
        const session = await authClient.getSession();
        if (!active) return;
        const currentUser = session?.data?.user || null;
        setUser(currentUser);
        if (currentUser?.role === "seller") {
          setViewRole("seller");
        }
      } catch {
        if (active) setUser(null);
      } finally {
        if (active) setLoading(false);
      }
    }

    loadSession();
    return () => {
      active = false;
    };
  }, []);

  async function handleSignOut() {
    await authClient.signOut();
    router.replace("/login");
  }

  function handleCopyKey(key) {
    navigator.clipboard.writeText(key);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(""), 1800);
  }

  const stats = viewRole === "seller" ? sellerStats : buyerStats;

  return (
    <div className="flex min-h-screen flex-col bg-muted/30 text-foreground">
      <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-6">
            <Logo />
            <nav className="hidden items-center gap-1 md:flex" aria-label="Dashboard">
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-2 rounded-lg bg-accent px-3 py-1.5 text-sm font-medium text-foreground"
              >
                <LayoutDashboard className="h-4 w-4 text-primary" />
                Overview
              </Link>
              <Link
                href="/catalog"
                className="rounded-lg px-3 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                Catalog
              </Link>
              <Link
                href="/wishlist"
                className="rounded-lg px-3 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                Wishlist
              </Link>
              <Link
                href="/cart"
                className="rounded-lg px-3 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                Cart
              </Link>
            </nav>
          </div>

          <div className="flex items-center gap-2">
            <div className="hidden items-center rounded-xl border border-border bg-muted/60 p-1 sm:flex">
              <button
                type="button"
                onClick={() => setViewRole("buyer")}
                className={`cursor-pointer rounded-lg px-3 py-1 text-xs font-medium transition ${
                  viewRole === "buyer"
                    ? "bg-card text-foreground shadow-xs"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Buyer
              </button>
              <button
                type="button"
                onClick={() => setViewRole("seller")}
                className={`cursor-pointer rounded-lg px-3 py-1 text-xs font-medium transition ${
                  viewRole === "seller"
                    ? "bg-card text-foreground shadow-xs"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Seller
              </button>
            </div>

            <Link href="/settings">
              <Button variant="ghost" className="h-9 w-9 p-0" aria-label="Settings">
                <Settings className="h-4 w-4" />
              </Button>
            </Link>

            <Button
              variant="secondary"
              onClick={handleSignOut}
              className="h-9 px-3"
            >
              <LogOut className="h-4 w-4" />
              <span className="hidden sm:inline">Sign out</span>
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6 px-4 py-8 sm:px-6 lg:px-8">
        <section className="flex flex-col justify-between gap-4 rounded-3xl border border-border bg-card p-6 shadow-xs sm:flex-row sm:items-center sm:p-8">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2">
              <Badge variant="secondary" className="font-mono text-[11px] uppercase">
                {viewRole === "seller" ? "Creator Studio" : "Buyer Library"}
              </Badge>
              {!loading && user?.email && (
                <span className="text-xs text-muted-foreground">{user.email}</span>
              )}
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
              Welcome back,{" "}
              <span className="bg-[image:var(--brand-gradient)] bg-clip-text text-transparent">
                {user?.name || "Creator"}
              </span>
            </h1>
            <p className="text-sm text-muted-foreground">
              {viewRole === "seller"
                ? "Track your digital asset sales, review status, and payouts."
                : "Access your purchased downloads, commercial license keys, and orders."}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {viewRole === "seller" ? (
              <Link href="/sell">
                <Button className="h-10 px-4">
                  <Plus className="h-4 w-4" />
                  Upload Asset
                </Button>
              </Link>
            ) : (
              <Link href="/catalog">
                <Button className="h-10 px-4">
                  Browse Catalog
                  <ArrowUpRight className="h-4 w-4" />
                </Button>
              </Link>
            )}
          </div>
        </section>

        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.label}
                className="rounded-2xl border border-border bg-card p-5 shadow-xs"
              >
                <div className="flex items-center justify-between pb-2">
                  <h2 className="text-xs font-medium text-muted-foreground">
                    {item.label}
                  </h2>
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent text-primary">
                    <Icon className="h-4 w-4" />
                  </span>
                </div>
                <div className="text-2xl font-extrabold tracking-tight text-foreground">
                  {item.value}
                </div>
                <p className="mt-1 text-xs text-muted-foreground">{item.meta}</p>
              </div>
            );
          })}
        </section>

        {viewRole === "buyer" ? (
          <section className="rounded-2xl border border-border bg-card p-6 shadow-xs">
            <div className="mb-4 flex flex-row items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold text-foreground">Recent Purchases</h2>
                <p className="text-sm text-muted-foreground">
                  Download files or copy your active license keys anytime.
                </p>
              </div>
              <Link href="/catalog">
                <Button variant="secondary" className="h-9 px-3.5 text-xs">
                  Buy More
                </Button>
              </Link>
            </div>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Asset</TableHead>
                  <TableHead>License</TableHead>
                  <TableHead>License Key</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Price</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {recentPurchases.map((order) => (
                  <TableRow key={order.id}>
                    <TableCell>
                      <div className="font-semibold text-foreground">
                        {order.name}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {order.id} · {order.category}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">{order.license}</Badge>
                    </TableCell>
                    <TableCell>
                      <button
                        type="button"
                        onClick={() => handleCopyKey(order.licenseKey)}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-muted/60 px-2.5 py-1 font-mono text-xs text-foreground transition hover:bg-accent"
                      >
                        <span>{order.licenseKey}</span>
                        {copiedKey === order.licenseKey ? (
                          <Check className="h-3.5 w-3.5 text-primary" />
                        ) : (
                          <Copy className="h-3.5 w-3.5 text-muted-foreground" />
                        )}
                      </button>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {order.date}
                    </TableCell>
                    <TableCell className="font-semibold text-foreground">
                      {order.price}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button variant="secondary" className="h-8 px-3 text-xs">
                        <Download className="h-3.5 w-3.5" />
                        Download
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </section>
        ) : (
          <section className="rounded-2xl border border-border bg-card p-6 shadow-xs">
            <div className="mb-4 flex flex-row items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold text-foreground">Your Published Assets</h2>
                <p className="text-sm text-muted-foreground">
                  Monitor pricing, total sales, and publishing status.
                </p>
              </div>
              <Link href="/sell">
                <Button className="h-9 px-3.5 text-xs">
                  <Plus className="h-3.5 w-3.5" />
                  New Asset
                </Button>
              </Link>
            </div>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Product</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Price</TableHead>
                  <TableHead>Sales</TableHead>
                  <TableHead>Revenue</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {sellerProducts.map((product) => (
                  <TableRow key={product.id}>
                    <TableCell>
                      <div className="font-semibold text-foreground">
                        {product.name}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {product.id}
                      </div>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {product.category}
                    </TableCell>
                    <TableCell className="font-medium text-foreground">
                      {product.price}
                    </TableCell>
                    <TableCell className="text-foreground">
                      {product.sales}
                    </TableCell>
                    <TableCell className="font-semibold text-foreground">
                      {product.revenue}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          product.status === "Published"
                            ? "default"
                            : "secondary"
                        }
                      >
                        {product.status}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </section>
        )}
      </main>
    </div>
  );
}
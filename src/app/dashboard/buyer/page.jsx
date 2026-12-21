"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  LayoutDashboard,
  ShoppingBag,
  KeyRound,
  Heart,
  DollarSign,
  Download,
  Copy,
  Check,
  LogOut,
  User,
  MessageSquare,
  Store,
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

const fallbackOrders = [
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
];

export default function BuyerDashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [orders, setOrders] = useState(fallbackOrders);
  const [stats, setStats] = useState({
    purchases: 2,
    spent: "$128",
    downloads: 2,
    reviews: 0,
  });
  const [copiedKey, setCopiedKey] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    let active = true;

    async function loadBuyerData() {
      try {
        const session = await authClient.getSession();
        if (!active) return;

        const currentUser = session?.data?.user || null;
        if (!currentUser) {
          router.replace("/login?next=/dashboard/buyer");
          return;
        }

        if (currentUser.role === "admin") {
          router.replace("/dashboard/admin");
          return;
        }

        if (currentUser.role === "seller") {
          router.replace("/dashboard/seller");
          return;
        }

        setUser(currentUser);

        const res = await fetch(`${API_BASE}/api/buyer/dashboard`, {
          credentials: "include",
        });

        if (res.ok && active) {
          const data = await res.json();
          if (data?.stats) {
            setStats({
              purchases: data.stats.purchases ?? 0,
              spent: data.stats.spent ?? "$0",
              downloads: data.stats.downloads ?? 0,
              reviews: data.stats.reviews ?? 0,
            });
          }
          if (Array.isArray(data?.orders) && data.orders.length > 0) {
            setOrders(data.orders);
          }
        }
      } catch {
        if (active) {
          setNotice("Showing cached overview until backend buyer API responds.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadBuyerData();
    return () => {
      active = false;
    };
  }, [router]);

  async function handleSignOut() {
    await authClient.signOut();
    router.replace("/login");
  }

  function handleCopyKey(key) {
    navigator.clipboard.writeText(key);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(""), 1800);
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-muted/30 text-sm text-muted-foreground">
        Loading buyer dashboard...
      </div>
    );
  }

  const statCards = [
    { label: "Total Purchases", value: String(stats.purchases), icon: ShoppingBag },
    { label: "Total Spent", value: stats.spent, icon: DollarSign },
    { label: "Downloadable Assets", value: String(stats.downloads), icon: Download },
    { label: "Reviews Submitted", value: String(stats.reviews), icon: MessageSquare },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-muted/30 text-foreground">
      <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-6">
            <Logo />
            <nav className="hidden items-center gap-1 md:flex" aria-label="Buyer navigation">
              <Link
                href="/dashboard/buyer"
                className="inline-flex items-center gap-2 rounded-lg bg-accent px-3 py-1.5 text-sm font-medium text-foreground"
              >
                <LayoutDashboard className="h-4 w-4 text-primary" />
                Overview
              </Link>
              <Link
                href="/dashboard/buyer/purchases"
                className="rounded-lg px-3 py-1.5 text-sm font-medium text-muted-foreground transition hover:bg-muted hover:text-foreground"
              >
                Purchases
              </Link>
              <Link
                href="/dashboard/buyer/reviews"
                className="rounded-lg px-3 py-1.5 text-sm font-medium text-muted-foreground transition hover:bg-muted hover:text-foreground"
              >
                Reviews
              </Link>
              <Link
                href="/dashboard/buyer/profile"
                className="rounded-lg px-3 py-1.5 text-sm font-medium text-muted-foreground transition hover:bg-muted hover:text-foreground"
              >
                Profile
              </Link>
            </nav>
          </div>

          <div className="flex items-center gap-2">
            <Link href="/become-a-seller">
              <Button variant="secondary" className="h-9 px-3 text-xs">
                <Store className="h-4 w-4" />
                <span className="hidden sm:inline">Become a Seller</span>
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
        <aside className="hidden w-60 shrink-0 flex-col justify-between rounded-2xl border border-border bg-card p-4 shadow-xs lg:flex">
          <div className="space-y-4">
            <div className="flex items-center gap-3 rounded-xl border border-border bg-muted/40 p-3">
              {user?.image ? (
                <img
                  src={user.image}
                  alt={user.name || "Buyer"}
                  className="h-10 w-10 rounded-full object-cover"
                />
              ) : (
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-accent text-primary">
                  <User className="h-5 w-5" />
                </div>
              )}
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-foreground">
                  {user?.name || "Buyer"}
                </p>
                <p className="truncate text-xs text-muted-foreground">
                  {user?.email || ""}
                </p>
              </div>
            </div>

            <div className="space-y-1 text-sm">
              <Link
                href="/dashboard/buyer"
                className="flex items-center gap-2.5 rounded-xl bg-accent px-3 py-2 font-medium text-foreground"
              >
                <LayoutDashboard className="h-4 w-4 text-primary" />
                Overview
              </Link>
              <Link
                href="/dashboard/buyer/purchases"
                className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-muted-foreground transition hover:bg-muted hover:text-foreground"
              >
                <ShoppingBag className="h-4 w-4" />
                My Purchases
              </Link>
              <Link
                href="/dashboard/buyer/reviews"
                className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-muted-foreground transition hover:bg-muted hover:text-foreground"
              >
                <MessageSquare className="h-4 w-4" />
                My Reviews
              </Link>
              <Link
                href="/dashboard/buyer/profile"
                className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-muted-foreground transition hover:bg-muted hover:text-foreground"
              >
                <KeyRound className="h-4 w-4" />
                Profile
              </Link>
              <Link
                href="/wishlist"
                className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-muted-foreground transition hover:bg-muted hover:text-foreground"
              >
                <Heart className="h-4 w-4" />
                Wishlist
              </Link>
            </div>
          </div>

          <Link href="/catalog">
            <Button className="h-10 w-full">
              Explore Products
              <ArrowUpRight className="h-4 w-4" />
            </Button>
          </Link>
        </aside>

        <main className="flex min-w-0 flex-1 flex-col gap-6">
          <section className="flex flex-col justify-between gap-4 rounded-3xl border border-border bg-card p-6 shadow-xs sm:flex-row sm:items-center">
            <div className="space-y-1">
              <Badge variant="secondary" className="font-mono text-[11px] uppercase">
                Buyer Dashboard
              </Badge>
              <h1 className="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
                Welcome,{" "}
                <span className="bg-[image:var(--brand-gradient)] bg-clip-text text-transparent">
                  {user?.name || "Buyer"}
                </span>
              </h1>
              <p className="text-sm text-muted-foreground">
                Manage your orders, download digital assets, and copy license keys.
              </p>
            </div>

            <Link href="/catalog">
              <Button className="h-10 px-4">
                Browse Catalog
                <ArrowUpRight className="h-4 w-4" />
              </Button>
            </Link>
          </section>

          {notice && (
            <div className="flex items-center gap-2.5 rounded-xl border border-border bg-card px-4 py-3 text-xs text-muted-foreground">
              <AlertCircle className="h-4 w-4 shrink-0 text-primary" />
              <span>{notice}</span>
            </div>
          )}

          <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {statCards.map((card) => {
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
                </div>
              );
            })}
          </section>

          <section className="rounded-2xl border border-border bg-card p-6 shadow-xs">
            <div className="mb-4 flex items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold text-foreground">Recent Purchases</h2>
                <p className="text-sm text-muted-foreground">
                  Access license keys and download files from your verified orders.
                </p>
              </div>
              <Link href="/dashboard/buyer/purchases">
                <Button variant="secondary" className="h-9 px-3.5 text-xs">
                  View All
                </Button>
              </Link>
            </div>

            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Product</TableHead>
                  <TableHead>License</TableHead>
                  <TableHead>License Key</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Price</TableHead>
                  <TableHead className="text-right">Download</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {orders.map((order) => (
                  <TableRow key={order.id}>
                    <TableCell>
                      <div className="font-semibold text-foreground">{order.name}</div>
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
                    <TableCell className="text-muted-foreground">{order.date}</TableCell>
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
        </main>
      </div>
    </div>
  );
}
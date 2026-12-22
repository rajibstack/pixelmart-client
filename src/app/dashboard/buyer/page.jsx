"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ShoppingBag,
  KeyRound,
  Heart,
  Download,
  ArrowUpRight,
  Store,
  Copy,
  Check,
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

function parseAmount(order) {
  const raw = order?.amountNumeric ?? order?.amount ?? order?.price ?? 0;
  const num = Number(String(raw).replace(/[^0-9.-]+/g, ""));
  return Number.isFinite(num) ? num : 0;
}

export default function BuyerDashboardPage() {
  const [orders, setOrders] = useState([]);
  const [wishlistCount, setWishlistCount] = useState(0);
  const [copiedKey, setCopiedKey] = useState("");
  const [downloadingId, setDownloadingId] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadBuyerOverview() {
      try {
        const [ordersRes, wishlistRes] = await Promise.all([
          fetch(`${API_BASE}/api/buyer/purchases`, {
            credentials: "include",
            cache: "no-store",
          }),
          fetch(`${API_BASE}/api/wishlist`, {
            credentials: "include",
            cache: "no-store",
          }),
        ]);

        if (!active) return;

        if (ordersRes.ok) {
          const data = await ordersRes.json();
          const list = Array.isArray(data?.orders) ? data.orders : data?.items || [];
          setOrders(list);
        }

        if (wishlistRes.ok) {
          const data = await wishlistRes.json();
          const items = Array.isArray(data?.items) ? data.items : data?.wishlist || [];
          setWishlistCount(items.length);
        }
      } catch {
        if (active) setError("Could not load buyer account data.");
      }
    }

    loadBuyerOverview();
    return () => {
      active = false;
    };
  }, []);

  function handleCopyKey(key) {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(key).catch(() => {});
    }
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(""), 1800);
  }

  async function handleDownload(order) {
    setError("");
    const rowId = String(order._id || order.id || order.orderId);
    setDownloadingId(rowId);

    try {
      const params = new URLSearchParams();
      if (order.productId) params.set("productId", String(order.productId));
      const qs = params.toString();

      const res = await fetch(
        `${API_BASE}/api/buyer/downloads/${encodeURIComponent(order.orderId || rowId)}${qs ? `?${qs}` : ""}`,
        { credentials: "include" }
      );
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data?.message || "Could not authorize asset download.");
      }

      if (data?.fileUrl && /^https?:\/\//i.test(data.fileUrl)) {
        window.open(data.fileUrl, "_blank", "noopener,noreferrer");
        return;
      }

      const content = [
        `Asset: ${order.productTitle || order.name || "Digital Asset"}`,
        `Order ID: ${data?.orderId || order.orderId || rowId}`,
        `License Key: ${data?.licenseKey || order.licenseKey || "Verified"}`,
        `File Type: ${data?.fileType || "ZIP"}`,
      ].join("\n");

      const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${(order.productTitle || "pixelmart-asset").toLowerCase().replace(/\s+/g, "-")}-license.txt`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(err?.message || "Download failed.");
    } finally {
      setDownloadingId("");
    }
  }

  const totalSpent = orders.reduce((sum, item) => sum + parseAmount(item), 0);
  const activeLicensesCount = orders.filter((o) => Boolean(o.licenseKey)).length;

  const cards = [
    { label: "Purchased Assets", value: String(orders.length), icon: ShoppingBag },
    { label: "Active Licenses", value: String(activeLicensesCount), icon: KeyRound },
    { label: "Saved Wishlist", value: String(wishlistCount), icon: Heart },
    { label: "Total Spent", value: `$${totalSpent.toFixed(2)}`, icon: Download },
  ];

  return (
    <DashboardPageShell
      allowedRoles={["buyer"]}
      loginNextPath="/dashboard/buyer"
      backHref="/catalog"
      backLabel="Explore Catalog"
      loadingText="Loading buyer dashboard..."
    >
      {(user) => (
        <>
          <section className="flex flex-col justify-between gap-4 rounded-3xl border border-border bg-card p-6 shadow-xs sm:flex-row sm:items-center">
            <div className="space-y-1">
              <Badge variant="secondary" className="font-mono text-[11px] uppercase">
                Buyer Dashboard
              </Badge>
              <h1 className="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
                Welcome back,{" "}
                <span className="bg-[image:var(--brand-gradient)] bg-clip-text text-transparent">
                  {user?.name || "Buyer"}
                </span>
              </h1>
              <p className="text-sm text-muted-foreground">{user?.email || ""}</p>
            </div>

            <div className="flex flex-wrap gap-2">
              <Link href="/become-a-seller">
                <Button variant="secondary" className="h-10 px-4">
                  <Store className="h-4 w-4" />
                  Become a Seller
                </Button>
              </Link>
              <Link href="/catalog">
                <Button className="h-10 px-4">
                  Explore Catalog
                  <ArrowUpRight className="h-4 w-4" />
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

          <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {cards.map((card) => {
              const Icon = card.icon;
              return (
                <div
                  key={card.label}
                  className="rounded-2xl border border-border bg-card p-5 shadow-xs"
                >
                  <div className="flex items-center justify-between pb-2">
                    <h2 className="text-xs font-medium text-muted-foreground">{card.label}</h2>
                    <Icon className="h-4 w-4 text-primary" />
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
              <h2 className="text-lg font-bold text-foreground">Recent Purchases</h2>
              <Link href="/dashboard/buyer/purchases">
                <Button variant="secondary" className="h-9 px-3.5 text-xs">
                  View All
                </Button>
              </Link>
            </div>

            {orders.length === 0 ? (
              <p className="rounded-xl border border-dashed border-border bg-muted/30 p-8 text-center text-sm text-muted-foreground">
                No completed orders yet.
              </p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Asset</TableHead>
                    <TableHead>License Key</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead className="text-right">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {orders.slice(0, 5).map((order, idx) => {
                    const rowId = String(order._id || order.id || order.orderId || idx);
                    return (
                      <TableRow key={rowId}>
                        <TableCell className="font-semibold text-foreground">
                          {order.productTitle || order.name}
                        </TableCell>
                        <TableCell>
                          {order.licenseKey ? (
                            <button
                              type="button"
                              onClick={() => handleCopyKey(order.licenseKey)}
                              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-muted/60 px-2.5 py-1 font-mono text-xs"
                            >
                              <span>{order.licenseKey}</span>
                              {copiedKey === order.licenseKey ? (
                                <Check className="h-3.5 w-3.5 text-primary" />
                              ) : (
                                <Copy className="h-3.5 w-3.5 text-muted-foreground" />
                              )}
                            </button>
                          ) : (
                            <span className="text-xs text-muted-foreground">Pending</span>
                          )}
                        </TableCell>
                        <TableCell className="font-semibold text-foreground">
                          ${parseAmount(order).toFixed(2)}
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            variant="secondary"
                            disabled={downloadingId === rowId}
                            onClick={() => handleDownload(order)}
                            className="h-8 px-3 text-xs"
                          >
                            <Download className="h-3.5 w-3.5" />
                            {downloadingId === rowId ? "Preparing..." : "Download"}
                          </Button>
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
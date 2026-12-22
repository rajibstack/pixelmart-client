"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Download, Copy, Check, ShoppingBag, AlertCircle } from "lucide-react";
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

function formatAmount(order) {
  if (typeof order?.amount === "string" && order.amount.trim()) {
    return order.amount;
  }
  const raw = order?.amountNumeric ?? order?.amount ?? order?.price ?? 0;
  const num = Number(String(raw).replace(/[^0-9.-]+/g, ""));
  return Number.isFinite(num) ? `$${num.toFixed(2)}` : "$0.00";
}

export default function BuyerPurchasesPage() {
  const [loading, setLoading] = useState(true);
  const [orders, setOrders] = useState([]);
  const [copiedKey, setCopiedKey] = useState("");
  const [downloadingId, setDownloadingId] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadPurchases() {
      try {
        const res = await fetch(`${API_BASE}/api/buyer/purchases`, {
          credentials: "include",
          cache: "no-store",
        });
        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          throw new Error(err?.message || "Failed to load purchases.");
        }
        const data = await res.json();
        if (active) {
          setOrders(Array.isArray(data?.orders) ? data.orders : []);
        }
      } catch (err) {
        if (active) {
          setError(err?.message || "Could not fetch your purchased items.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadPurchases();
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

  return (
    <DashboardPageShell
      allowedRoles={["buyer"]}
      loginNextPath="/dashboard/buyer/purchases"
      backHref="/dashboard/buyer"
      backLabel="Back to Overview"
    >
      <section className="rounded-3xl border border-border bg-card p-6 shadow-xs">
        <Badge variant="secondary" className="font-mono text-[11px] uppercase">
          Buyer Library
        </Badge>
        <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
          My Purchases
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Download verified digital assets and copy your commercial license keys.
        </p>
      </section>

      {error && (
        <div
          role="alert"
          className="flex items-center gap-2.5 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
        >
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <section className="rounded-2xl border border-border bg-card p-6 shadow-xs">
        {loading ? (
          <p className="py-10 text-center text-sm text-muted-foreground">
            Loading your purchases...
          </p>
        ) : orders.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-muted/30 px-6 py-14 text-center">
            <ShoppingBag className="mb-3 h-10 w-10 text-muted-foreground" />
            <h2 className="text-lg font-bold text-foreground">No purchases yet</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Explore the catalog to buy UI kits, templates, and source code.
            </p>
            <Link href="/catalog" className="mt-5">
              <Button className="h-10 px-5">Explore Catalog</Button>
            </Link>
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Product</TableHead>
                <TableHead>License</TableHead>
                <TableHead>License Key</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {orders.map((order, idx) => {
                const rowId = String(order._id || order.id || order.orderId || idx);
                const rowKey = `${rowId}-${order.productId || idx}`;
                return (
                  <TableRow key={rowKey}>
                    <TableCell>
                      <div className="font-semibold text-foreground">
                        {order.productTitle || order.name}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {order.orderId || order.id}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">{order.license || "Commercial"}</Badge>
                    </TableCell>
                    <TableCell>
                      {order.licenseKey ? (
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
                      ) : (
                        <span className="text-xs text-muted-foreground">Pending</span>
                      )}
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {order.date || order.createdAt || "-"}
                    </TableCell>
                    <TableCell className="font-semibold text-foreground">
                      {formatAmount(order)}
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
    </DashboardPageShell>
  );
}
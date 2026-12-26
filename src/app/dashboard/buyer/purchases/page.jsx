"use client";

import { useEffect, useState } from "react";
import { Download, ShoppingBag, AlertCircle } from "lucide-react";
import { DashboardPageShell } from "@/components/layout/DashboardPageShell";
import { Badge } from "@/components/ui/Badge";
import { ProductUpdatesPanel } from "@/components/buyer/ProductUpdatesPanel";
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

function normalizePurchases(payload) {
  if (Array.isArray(payload?.purchases)) return payload.purchases;
  if (Array.isArray(payload?.orders)) return payload.orders;
  if (Array.isArray(payload?.data?.purchases)) return payload.data.purchases;
  if (Array.isArray(payload?.data)) return payload.data;
  return [];
}

function parseFilenameFromHeader(headerValue, fallback = "digital-asset.zip") {
  if (!headerValue) return fallback;
  const utf8Match = headerValue.match(/filename\*=UTF-8''([^;]+)/i);
  if (utf8Match?.[1]) {
    try {
      return decodeURIComponent(utf8Match[1]).replace(/["']/g, "");
    } catch {
      return utf8Match[1].replace(/["']/g, "");
    }
  }
  const plainMatch = headerValue.match(/filename="?([^";]+)"?/i);
  return plainMatch?.[1] || fallback;
}

export default function BuyerPurchasesPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [downloadingKey, setDownloadingKey] = useState("");

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const res = await fetch(`${API_BASE}/api/buyer/purchases`, {
          credentials: "include",
          cache: "no-store",
        });
        if (!res.ok) throw new Error("Failed to load purchases.");
        const data = await res.json().catch(() => ({}));
        if (active) setItems(normalizePurchases(data));
      } catch (err) {
        if (active) setError(err?.message || "Could not fetch purchases.");
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  async function handleDownload(row, key, downloadUrl) {
    setError("");
    setDownloadingKey(key);
    try {
      const res = await fetch(downloadUrl, {
        credentials: "include",
        cache: "no-store",
      });

      const contentType = res.headers.get("content-type") || "";
      if (!res.ok || contentType.includes("application/json")) {
        const payload = await res.json().catch(() => ({}));
        throw new Error(
          payload?.message || "Asset file is not available for download yet."
        );
      }

      const blob = await res.blob();
      const suggestedName = `${(row.productTitle || "digital-asset")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "")}-v${row.currentVersion || "1.0.0"}.zip`;
      const filename = parseFilenameFromHeader(
        res.headers.get("content-disposition"),
        suggestedName
      );

      const objectUrl = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = objectUrl;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(objectUrl);
    } catch (err) {
      setError(err?.message || "Could not download the asset.");
    } finally {
      setDownloadingKey("");
    }
  }

  return (
    <DashboardPageShell
      allowedRoles={["buyer", "seller", "admin"]}
      loginNextPath="/dashboard/buyer/purchases"
      loadingText="Loading your purchases..."
    >
      <div className="min-w-0 space-y-7">
        <section className="rounded-3xl border border-border bg-card p-6 shadow-xs sm:p-7">
          <Badge variant="secondary" className="font-mono text-[11px] uppercase">
            Licenses & Downloads
          </Badge>
          <h1 className="mt-2.5 text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
            My Purchases
          </h1>
          <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
            Download purchased assets, check current versions, and read product release updates.
          </p>
        </section>

        {error && (
          <div className="flex items-center gap-2.5 rounded-2xl border border-destructive/30 bg-destructive/10 px-4 py-3.5 text-sm text-destructive">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <ProductUpdatesPanel />

        <section className="min-w-0 rounded-3xl border border-border bg-card p-6 shadow-xs sm:p-7">
          {loading ? (
            <p className="py-10 text-center text-sm text-muted-foreground">
              Loading orders...
            </p>
          ) : items.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-muted/30 px-6 py-14 text-center">
              <ShoppingBag className="mb-3 h-10 w-10 text-muted-foreground" />
              <p className="text-sm text-muted-foreground">No purchased assets found.</p>
            </div>
          ) : (
            <div className="w-full overflow-x-auto rounded-2xl border border-border/70">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/40">
                    <TableHead className="px-4 py-3.5">Asset</TableHead>
                    <TableHead className="px-4 py-3.5">Order / Date</TableHead>
                    <TableHead className="px-4 py-3.5">Version & Updates</TableHead>
                    <TableHead className="px-4 py-3.5">License Key</TableHead>
                    <TableHead className="px-4 py-3.5">Amount</TableHead>
                    <TableHead className="px-4 py-3.5 text-right">Download</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {items.map((row, idx) => {
                    const id = String(row._id || row.id || row.orderId || idx);
                    const downloadOrderId = encodeURIComponent(row.orderId || id);
                    const productParam = row.productId
                      ? `?productId=${encodeURIComponent(row.productId)}`
                      : "";
                    const sep = productParam ? "&" : "?";
                    const downloadUrl =
                      row.downloadUrl ||
                      `${API_BASE}/api/buyer/downloads/${downloadOrderId}${productParam}${sep}raw=1`;
                    const amount = Number(row.amountNumeric ?? row.amount ?? row.price ?? 0);
                    const version =
                      row.currentVersion || row.latestUpdate?.version || "1.0.0";
                    const updatesCount = Number(row.updatesCount || 0);
                    const latestSummary = row.latestUpdate?.summary || "";
                    const isBusy = downloadingKey === id;

                    return (
                      <TableRow key={id} className="align-middle">
                        <TableCell className="px-4 py-4 font-semibold text-foreground">
                          {row.productTitle || row.title || "Digital Asset"}
                        </TableCell>
                        <TableCell className="px-4 py-4 text-xs text-muted-foreground">
                          {row.orderId ? `#${String(row.orderId).slice(-8)}` : "-"}{" "}
                          {row.date ? `· ${row.date}` : ""}
                        </TableCell>
                        <TableCell className="max-w-xs px-4 py-4 text-xs">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <Badge variant="outline">v{version}</Badge>
                            {updatesCount > 0 && (
                              <Badge variant="secondary">
                                {updatesCount} {updatesCount === 1 ? "update" : "updates"}
                              </Badge>
                            )}
                          </div>
                          {latestSummary && (
                            <p className="mt-1 line-clamp-1 text-[11px] text-muted-foreground">
                              {latestSummary}
                            </p>
                          )}
                        </TableCell>
                        <TableCell className="px-4 py-4 font-mono text-xs text-foreground">
                          {row.licenseKey || "PM-LICENSE"}
                        </TableCell>
                        <TableCell className="px-4 py-4 text-foreground">
                          ${amount.toFixed(2)}
                        </TableCell>
                        <TableCell className="whitespace-nowrap px-4 py-4 text-right">
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleDownload(row, id, downloadUrl)}
                            className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-background px-3 text-xs font-medium text-foreground hover:bg-muted disabled:opacity-60"
                          >
                            <Download className="h-3.5 w-3.5" />
                            {isBusy ? "Downloading..." : "Download"}
                          </button>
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
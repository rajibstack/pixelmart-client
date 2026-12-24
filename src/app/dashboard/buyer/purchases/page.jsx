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

export default function BuyerPurchasesPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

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

  return (
    <DashboardPageShell
      allowedRoles={["buyer", "seller", "admin"]}
      loginNextPath="/dashboard/buyer/purchases"
      loadingText="Loading your purchases..."
    >
      <section className="rounded-3xl border border-border bg-card p-6 shadow-xs">
        <Badge variant="secondary" className="font-mono text-[11px] uppercase">
          Licenses & Downloads
        </Badge>
        <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
          My Purchases
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Download purchased assets, check current versions, and read product release updates.
        </p>
      </section>

      {error && (
        <div className="flex items-center gap-2.5 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <ProductUpdatesPanel />

      <section className="rounded-2xl border border-border bg-card p-6 shadow-xs">
        {loading ? (
          <p className="py-10 text-center text-sm text-muted-foreground">
            Loading orders...
          </p>
        ) : items.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-muted/30 px-6 py-14 text-center">
            <ShoppingBag className="mb-3 h-10 w-10 text-muted-foreground" />
            <p className="text-sm text-muted-foreground">No purchased assets found.</p>
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Asset</TableHead>
                <TableHead>Order / Date</TableHead>
                <TableHead>Version & Updates</TableHead>
                <TableHead>License Key</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead className="text-right">Download</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((row, idx) => {
                const id = String(row._id || row.id || row.orderId || idx);
                const downloadOrderId = encodeURIComponent(row.orderId || id);
                const productParam = row.productId
                  ? `?productId=${encodeURIComponent(row.productId)}`
                  : "";
                const downloadUrl =
                  row.downloadUrl ||
                  `${API_BASE}/api/buyer/downloads/${downloadOrderId}${productParam}`;
                const amount = Number(row.amountNumeric ?? row.amount ?? row.price ?? 0);
                const version = row.currentVersion || row.latestUpdate?.version || "1.0.0";
                const updatesCount = Number(row.updatesCount || 0);
                const latestSummary = row.latestUpdate?.summary || "";

                return (
                  <TableRow key={id}>
                    <TableCell className="font-semibold text-foreground">
                      {row.productTitle || row.title || "Digital Asset"}
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      {row.orderId ? `#${String(row.orderId).slice(-8)}` : "-"}{" "}
                      {row.date ? `· ${row.date}` : ""}
                    </TableCell>
                    <TableCell className="max-w-xs text-xs">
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
                    <TableCell className="font-mono text-xs">
                      {row.licenseKey || "PM-LICENSE"}
                    </TableCell>
                    <TableCell>${amount.toFixed(2)}</TableCell>
                    <TableCell className="text-right">
                      <a
                        href={downloadUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border bg-background px-3 text-xs font-medium hover:bg-muted"
                      >
                        <Download className="h-3.5 w-3.5" />
                        Download
                      </a>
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
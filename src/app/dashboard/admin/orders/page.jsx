"use client";

import { useEffect, useMemo, useState } from "react";
import { Eye, X } from "lucide-react";
import { DashboardPageShell } from "@/components/layout/DashboardPageShell";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { useModalDismiss } from "@/hooks/useModalDismiss";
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

function extractList(payload, key) {
  if (Array.isArray(payload?.[key])) return payload[key];
  if (Array.isArray(payload?.data?.[key])) return payload.data[key];
  if (Array.isArray(payload?.data)) return payload.data;
  return [];
}

function getOrderStatusVariant(status) {
  const s = String(status || "pending").toLowerCase();
  if (s === "paid" || s === "completed" || s === "succeeded") return "default";
  if (s === "failed" || s === "refunded" || s === "cancelled") return "destructive";
  return "secondary";
}

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useModalDismiss(Boolean(selectedOrder), () => setSelectedOrder(null));

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetch(`${API_BASE}/api/admin/orders`, {
      credentials: "include",
      cache: "no-store",
    })
      .then(async (r) => {
        const d = await r.json().catch(() => ({}));
        if (!r.ok) {
          throw new Error(d?.message || "Failed to load orders.");
        }
        return d;
      })
      .then((d) => {
        if (active) {
          setOrders(extractList(d, "orders"));
          setError("");
        }
      })
      .catch((e) => {
        if (active) setError(e?.message || "Could not fetch orders.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((o) => {
      const orderId = String(o.orderId || o._id || "").toLowerCase();
      const buyerEmail = String(o.buyerEmail || o.email || "").toLowerCase();
      const status = String(o.status || o.paymentStatus || "pending").toLowerCase();
      const matchesQuery = !q || orderId.includes(q) || buyerEmail.includes(q);
      const matchesStatus = statusFilter === "all" || status === statusFilter;
      return matchesQuery && matchesStatus;
    });
  }, [orders, search, statusFilter]);

  return (
    <DashboardPageShell
      allowedRoles={["admin"]}
      loginNextPath="/dashboard/admin/orders"
    >
      <div className="min-w-0 space-y-7">
        <section className="flex flex-wrap items-end justify-between gap-5 rounded-3xl border border-border bg-card p-6 shadow-xs sm:p-7">
          <div className="min-w-0 space-y-1.5">
            <Badge variant="secondary" className="font-mono text-[11px] uppercase">
              Audit
            </Badge>
            <h1 className="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
              Order Management
            </h1>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Payment state is webhook-verified; manual unpaid-to-paid overrides are disabled.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search Order ID or buyer email..."
              className="h-9 w-64 rounded-xl"
            />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="h-9 rounded-xl border border-border bg-background px-3 text-xs font-medium text-foreground"
            >
              <option value="all">All Statuses</option>
              <option value="paid">paid</option>
              <option value="pending">pending</option>
              <option value="failed">failed</option>
              <option value="refunded">refunded</option>
            </select>
          </div>
        </section>

        <section className="min-w-0 rounded-3xl border border-border bg-card p-6 shadow-xs sm:p-7">
          {error && (
            <p className="mb-5 rounded-2xl border border-destructive/30 bg-destructive/10 px-4 py-3.5 text-sm text-destructive">
              {error}
            </p>
          )}

          {loading ? (
            <p className="py-10 text-center text-sm text-muted-foreground">
              Loading orders...
            </p>
          ) : filtered.length === 0 ? (
            <p className="py-10 text-center text-sm text-muted-foreground">
              No orders found.
            </p>
          ) : (
            <div className="w-full overflow-x-auto rounded-2xl border border-border/70">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/40">
                    <TableHead className="px-4 py-3.5">Order ID</TableHead>
                    <TableHead className="px-4 py-3.5">Buyer</TableHead>
                    <TableHead className="px-4 py-3.5">Items</TableHead>
                    <TableHead className="px-4 py-3.5">Total</TableHead>
                    <TableHead className="px-4 py-3.5">Status</TableHead>
                    <TableHead className="px-4 py-3.5">Date</TableHead>
                    <TableHead className="px-4 py-3.5 text-right">Details</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.map((o, i) => {
                    const itemsCount = Array.isArray(o.items) ? o.items.length : 1;
                    const dateStr = o.createdAt
                      ? new Date(o.createdAt).toLocaleDateString()
                      : "-";
                    const statusText = o.status || o.paymentStatus || "pending";
                    return (
                      <TableRow key={String(o._id || o.orderId || i)} className="align-middle">
                        <TableCell className="px-4 py-4 font-mono text-xs text-foreground">
                          {o.orderId || o._id}
                        </TableCell>
                        <TableCell className="px-4 py-4 text-foreground">
                          {o.buyerEmail || o.buyerName || o.buyerId || "—"}
                        </TableCell>
                        <TableCell className="px-4 py-4 text-xs text-muted-foreground">
                          {itemsCount} asset{itemsCount === 1 ? "" : "s"}
                        </TableCell>
                        <TableCell className="px-4 py-4 font-semibold text-foreground">
                          ${Number(o.totalAmount ?? o.amount ?? 0).toFixed(2)}
                        </TableCell>
                        <TableCell className="px-4 py-4">
                          <Badge variant={getOrderStatusVariant(statusText)}>
                            {statusText}
                          </Badge>
                        </TableCell>
                        <TableCell className="px-4 py-4 text-xs text-muted-foreground">
                          {dateStr}
                        </TableCell>
                        <TableCell className="whitespace-nowrap px-4 py-4 text-right">
                          <Button
                            variant="secondary"
                            onClick={() => setSelectedOrder(o)}
                            className="h-8 px-2.5 text-xs"
                          >
                            <Eye className="h-3.5 w-3.5" />
                          </Button>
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

      {selectedOrder && (
        <div
          onClick={() => setSelectedOrder(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-2xl border border-border bg-card p-6 shadow-lg"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-foreground">Order Details</h2>
                <p className="font-mono text-xs text-muted-foreground">
                  {selectedOrder.orderId || selectedOrder._id}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="rounded-lg p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-4 space-y-2 rounded-xl border border-border/70 bg-muted/30 p-4 text-xs text-foreground">
              <p>Buyer: {selectedOrder.buyerEmail || selectedOrder.buyerName || "—"}</p>
              <p>Status: {selectedOrder.status || selectedOrder.paymentStatus || "pending"}</p>
              <p>
                Total: $
                {Number(selectedOrder.totalAmount ?? selectedOrder.amount ?? 0).toFixed(2)}
              </p>
              {Array.isArray(selectedOrder.items) && selectedOrder.items.length > 0 && (
                <div className="pt-2">
                  <p className="font-semibold">Purchased Assets:</p>
                  <ul className="mt-1.5 list-disc space-y-1 pl-4">
                    {selectedOrder.items.map((item, idx) => (
                      <li key={idx}>
                        {item.title || item.productTitle || item.productId} — $
                        {Number(item.price ?? 0).toFixed(2)}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </DashboardPageShell>
  );
}
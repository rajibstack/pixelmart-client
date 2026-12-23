"use client";

import { useEffect, useMemo, useState } from "react";
import { Eye, X } from "lucide-react";
import { DashboardPageShell } from "@/components/layout/DashboardPageShell";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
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

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetch(`${API_BASE}/api/admin/orders`, {
      credentials: "include",
      cache: "no-store",
    })
      .then(async (r) => {
        if (!r.ok) {
          const d = await r.json().catch(() => ({}));
          throw new Error(d?.message || "Failed to load orders.");
        }
        return r.json();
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
      const status = String(o.status || "pending").toLowerCase();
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
      <section className="flex flex-wrap items-end justify-between gap-4 rounded-3xl border border-border bg-card p-6 shadow-xs">
        <div>
          <Badge variant="secondary" className="font-mono text-[11px] uppercase">
            Audit
          </Badge>
          <h1 className="mt-2 text-2xl font-extrabold sm:text-3xl">Order Management</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Payment state is webhook-verified; manual unpaid-to-paid overrides are disabled.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search Order ID or buyer email..."
            className="h-9 w-64"
          />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-9 rounded-lg border border-border bg-background px-3 text-xs"
          >
            <option value="all">All Statuses</option>
            <option value="paid">paid</option>
            <option value="pending">pending</option>
            <option value="failed">failed</option>
            <option value="refunded">refunded</option>
          </select>
        </div>
      </section>

      <section className="rounded-2xl border border-border bg-card p-6 shadow-xs">
        {error && (
          <p className="mb-4 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
            {error}
          </p>
        )}

        {loading ? (
          <p className="py-8 text-center text-sm text-muted-foreground">Loading orders...</p>
        ) : filtered.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted-foreground">No orders found.</p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Order ID</TableHead>
                <TableHead>Buyer</TableHead>
                <TableHead>Items</TableHead>
                <TableHead>Total</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Date</TableHead>
                <TableHead className="text-right">Details</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((o, i) => {
                const itemsCount = Array.isArray(o.items) ? o.items.length : 1;
                const dateStr = o.createdAt
                  ? new Date(o.createdAt).toLocaleDateString()
                  : "-";
                return (
                  <TableRow key={String(o._id || o.orderId || i)}>
                    <TableCell className="font-mono text-xs">{o.orderId || o._id}</TableCell>
                    <TableCell>{o.buyerEmail || o.buyerName || o.buyerId || "—"}</TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      {itemsCount} asset{itemsCount === 1 ? "" : "s"}
                    </TableCell>
                    <TableCell className="font-semibold">
                      ${Number(o.totalAmount ?? o.amount ?? 0).toFixed(2)}
                    </TableCell>
                    <TableCell>
                      <Badge>{o.status || "pending"}</Badge>
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">{dateStr}</TableCell>
                    <TableCell className="text-right">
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
        )}
      </section>

      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg rounded-2xl border border-border bg-card p-6 shadow-lg">
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-lg font-bold">Order Details</h2>
                <p className="font-mono text-xs text-muted-foreground">
                  {selectedOrder.orderId || selectedOrder._id}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="rounded-lg p-1 hover:bg-muted"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-4 space-y-1.5 text-xs">
              <p>Buyer: {selectedOrder.buyerEmail || selectedOrder.buyerName || "—"}</p>
              <p>Status: {selectedOrder.status || "pending"}</p>
              <p>
                Total: $
                {Number(selectedOrder.totalAmount ?? selectedOrder.amount ?? 0).toFixed(2)}
              </p>
              {Array.isArray(selectedOrder.items) && selectedOrder.items.length > 0 && (
                <div className="pt-2">
                  <p className="font-semibold">Purchased Assets:</p>
                  <ul className="mt-1 list-disc pl-4">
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
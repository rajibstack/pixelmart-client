"use client";

import { useEffect, useState } from "react";
import { DashboardPageShell } from "@/components/layout/DashboardPageShell";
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

function extractList(payload, key) {
  if (Array.isArray(payload?.[key])) return payload[key];
  if (Array.isArray(payload?.data?.[key])) return payload.data[key];
  if (Array.isArray(payload?.data)) return payload.data;
  return [];
}

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState([]);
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

  return (
    <DashboardPageShell
      allowedRoles={["admin"]}
      loginNextPath="/dashboard/admin/orders"
      backHref="/dashboard/admin"
    >
      <section className="rounded-3xl border border-border bg-card p-6 shadow-xs">
        <Badge variant="secondary" className="font-mono text-[11px] uppercase">
          Audit
        </Badge>
        <h1 className="mt-2 text-2xl font-extrabold sm:text-3xl">Order Management</h1>
      </section>

      <section className="rounded-2xl border border-border bg-card p-6 shadow-xs">
        {error && (
          <p className="mb-4 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
            {error}
          </p>
        )}

        {loading ? (
          <p className="py-8 text-center text-sm text-muted-foreground">Loading orders...</p>
        ) : orders.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted-foreground">No orders found.</p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Order ID</TableHead>
                <TableHead>Buyer</TableHead>
                <TableHead>Total</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {orders.map((o, i) => (
                <TableRow key={String(o._id || o.orderId || i)}>
                  <TableCell className="font-mono text-xs">{o.orderId || o._id}</TableCell>
                  <TableCell>{o.buyerEmail || o.buyerName || o.buyerId || "—"}</TableCell>
                  <TableCell className="font-semibold">
                    ${Number(o.totalAmount ?? o.amount ?? 0).toFixed(2)}
                  </TableCell>
                  <TableCell>
                    <Badge>{o.status || "paid"}</Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </section>
    </DashboardPageShell>
  );
}
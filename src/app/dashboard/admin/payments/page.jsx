"use client";

import { useEffect, useMemo, useState } from "react";
import { DashboardPageShell } from "@/components/layout/DashboardPageShell";
import { Badge } from "@/components/ui/Badge";
import { Input } from "@/components/ui/Input";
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

export default function AdminPaymentsPage() {
  const [payments, setPayments] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetch(`${API_BASE}/api/admin/payments`, {
      credentials: "include",
      cache: "no-store",
    })
      .then(async (r) => {
        if (!r.ok) {
          const d = await r.json().catch(() => ({}));
          throw new Error(d?.message || "Failed to load payments.");
        }
        return r.json();
      })
      .then((d) => {
        if (active) {
          setPayments(extractList(d, "payments"));
          setError("");
        }
      })
      .catch((e) => {
        if (active) setError(e?.message || "Could not fetch payments.");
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
    return payments.filter((p) => {
      const tx = String(p.transactionId || p.stripeSessionId || p._id || "").toLowerCase();
      const status = String(p.status || "paid").toLowerCase();
      return (!q || tx.includes(q)) && (statusFilter === "all" || status === statusFilter);
    });
  }, [payments, search, statusFilter]);

  return (
    <DashboardPageShell
      allowedRoles={["admin"]}
      loginNextPath="/dashboard/admin/payments"
      backHref="/dashboard/admin"
    >
      <section className="flex flex-wrap items-end justify-between gap-4 rounded-3xl border border-border bg-card p-6 shadow-xs">
        <div>
          <Badge variant="secondary" className="font-mono text-[11px] uppercase">
            Transactions
          </Badge>
          <h1 className="mt-2 text-2xl font-extrabold sm:text-3xl">Payment Management</h1>
        </div>

        <div className="flex flex-wrap gap-2">
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search Transaction ID..."
            className="h-9 w-60"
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
          <p className="py-8 text-center text-sm text-muted-foreground">Loading payments...</p>
        ) : filtered.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted-foreground">No payments found.</p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Transaction ID</TableHead>
                <TableHead>Order ID</TableHead>
                <TableHead>Buyer</TableHead>
                <TableHead>Gateway</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Validated</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((p, i) => {
                const validated = p.validatedAt || p.paidAt || p.createdAt;
                return (
                  <TableRow key={String(p._id || p.transactionId || i)}>
                    <TableCell className="font-mono text-xs">
                      {p.transactionId || p.stripeSessionId || p._id}
                    </TableCell>
                    <TableCell className="font-mono text-xs">{p.orderId || "—"}</TableCell>
                    <TableCell>{p.buyerEmail || p.buyerName || "—"}</TableCell>
                    <TableCell>{p.gateway || "Stripe"}</TableCell>
                    <TableCell className="font-semibold">
                      ${Number(p.amount ?? p.totalAmount ?? 0).toFixed(2)}
                    </TableCell>
                    <TableCell>
                      <Badge>{p.status || "paid"}</Badge>
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      {validated ? new Date(validated).toLocaleDateString() : "-"}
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
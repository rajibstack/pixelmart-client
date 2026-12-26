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

function getPaymentBadgeVariant(status) {
  const s = String(status || "paid").toLowerCase();
  if (s === "paid" || s === "completed" || s === "succeeded") return "default";
  if (s === "failed" || s === "refunded" || s === "cancelled") return "destructive";
  return "secondary";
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
        const d = await r.json().catch(() => ({}));
        if (!r.ok) {
          throw new Error(d?.message || "Failed to load payments.");
        }
        return d;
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
    >
      <div className="min-w-0 space-y-7">
        <section className="flex flex-wrap items-end justify-between gap-5 rounded-3xl border border-border bg-card p-6 shadow-xs sm:p-7">
          <div className="min-w-0 space-y-1.5">
            <Badge variant="secondary" className="font-mono text-[11px] uppercase">
              Transactions
            </Badge>
            <h1 className="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
              Payment Management
            </h1>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Verify webhook-recorded transactions, gateways, and settlement statuses.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search Transaction ID..."
              className="h-9 w-60 rounded-xl"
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
              Loading payments...
            </p>
          ) : filtered.length === 0 ? (
            <p className="py-10 text-center text-sm text-muted-foreground">
              No payments found.
            </p>
          ) : (
            <div className="w-full overflow-x-auto rounded-2xl border border-border/70">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/40">
                    <TableHead className="px-4 py-3.5">Transaction ID</TableHead>
                    <TableHead className="px-4 py-3.5">Order ID</TableHead>
                    <TableHead className="px-4 py-3.5">Buyer</TableHead>
                    <TableHead className="px-4 py-3.5">Gateway</TableHead>
                    <TableHead className="px-4 py-3.5">Amount</TableHead>
                    <TableHead className="px-4 py-3.5">Status</TableHead>
                    <TableHead className="px-4 py-3.5">Validated</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.map((p, i) => {
                    const validated = p.validatedAt || p.paidAt || p.createdAt;
                    const statusText = p.status || "paid";
                    return (
                      <TableRow key={String(p._id || p.transactionId || i)} className="align-middle">
                        <TableCell className="px-4 py-4 font-mono text-xs text-foreground">
                          {p.transactionId || p.stripeSessionId || p._id}
                        </TableCell>
                        <TableCell className="px-4 py-4 font-mono text-xs text-muted-foreground">
                          {p.orderId || "—"}
                        </TableCell>
                        <TableCell className="px-4 py-4 text-foreground">
                          {p.buyerEmail || p.buyerName || "—"}
                        </TableCell>
                        <TableCell className="px-4 py-4 text-muted-foreground">
                          {p.gateway || "Stripe"}
                        </TableCell>
                        <TableCell className="px-4 py-4 font-semibold text-foreground">
                          ${Number(p.amount ?? p.totalAmount ?? 0).toFixed(2)}
                        </TableCell>
                        <TableCell className="px-4 py-4">
                          <Badge variant={getPaymentBadgeVariant(statusText)}>
                            {statusText}
                          </Badge>
                        </TableCell>
                        <TableCell className="px-4 py-4 text-xs text-muted-foreground">
                          {validated ? new Date(validated).toLocaleDateString() : "-"}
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
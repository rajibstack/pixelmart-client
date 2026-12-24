"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  TicketPercent,
  Plus,
  RefreshCw,
  ArrowLeft,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";
import { DashboardPageShell } from "@/components/layout/DashboardPageShell";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

const API_BASE = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
).replace(/\/+$/, "");

function extractCoupons(payload) {
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.coupons)) return payload.coupons;
  return [];
}

function formatDate(value) {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export default function AdminCouponsPage() {
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [code, setCode] = useState("");
  const [discountType, setDiscountType] = useState("percentage");
  const [discountValue, setDiscountValue] = useState("15");
  const [minOrderAmount, setMinOrderAmount] = useState("0");
  const [maxDiscountAmount, setMaxDiscountAmount] = useState("");
  const [usageLimit, setUsageLimit] = useState("100");
  const [perUserLimit, setPerUserLimit] = useState("1");
  const [expiresAt, setExpiresAt] = useState("");

  const loadCoupons = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`${API_BASE}/api/coupons`, {
        credentials: "include",
        cache: "no-store",
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(json?.message || "Failed to load coupons.");
      }
      setCoupons(extractCoupons(json));
    } catch (err) {
      setError(err?.message || "Could not load coupons.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCoupons();
  }, [loadCoupons]);

  async function handleCreateCoupon(e) {
    e.preventDefault();
    setError("");
    setSuccess("");
    setSubmitting(true);

    try {
      const payload = {
        code: code.trim().toUpperCase(),
        discountType,
        discountValue: Number(discountValue),
        minOrderAmount: Number(minOrderAmount || 0),
        maxDiscountAmount:
          maxDiscountAmount !== "" ? Number(maxDiscountAmount) : null,
        usageLimit: Number(usageLimit),
        perUserLimit: Number(perUserLimit),
        expiresAt,
      };

      const res = await fetch(`${API_BASE}/api/coupons`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(payload),
      });

      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(json?.message || "Could not create coupon.");
      }

      setSuccess(`Coupon "${payload.code}" created.`);
      setCode("");
      setMaxDiscountAmount("");
      await loadCoupons();
    } catch (err) {
      setError(err?.message || "Could not create coupon.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <DashboardPageShell
      allowedRoles={["admin"]}
      loginNextPath="/dashboard/admin/coupons"
      loadingText="Verifying admin privileges..."
    >
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-border bg-card p-6 shadow-xs">
        <div>
          <Badge variant="secondary" className="font-mono text-[11px] uppercase">
            Discount Rules
          </Badge>
          <h1 className="mt-2 flex items-center gap-2.5 text-2xl font-extrabold tracking-tight sm:text-3xl">
            <TicketPercent className="h-7 w-7 text-primary" />
            Coupon Management
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Create promo codes with expiry dates, global usage limits, and per-user guards.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="secondary"
            onClick={loadCoupons}
            disabled={loading}
            className="gap-1.5"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </Button>
          <Link href="/dashboard/admin">
            <Button variant="ghost" className="gap-1.5">
              <ArrowLeft className="h-4 w-4" />
              Overview
            </Button>
          </Link>
        </div>
      </section>

      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-700">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{success}</span>
        </div>
      )}

      <section className="grid gap-6 lg:grid-cols-12">
        <form
          onSubmit={handleCreateCoupon}
          className="space-y-4 rounded-2xl border border-border bg-card p-6 shadow-xs lg:col-span-5"
        >
          <h2 className="text-base font-bold text-foreground">Create Coupon</h2>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-muted-foreground">
              Coupon Code
            </label>
            <Input
              required
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              placeholder="PIXEL20"
              maxLength={24}
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground">
                Discount Type
              </label>
              <select
                value={discountType}
                onChange={(e) => setDiscountType(e.target.value)}
                className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm"
              >
                <option value="percentage">Percentage (%)</option>
                <option value="fixed">Fixed ($)</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground">
                Discount Value
              </label>
              <Input
                required
                type="number"
                step="0.01"
                min="0.01"
                value={discountValue}
                onChange={(e) => setDiscountValue(e.target.value)}
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground">
                Min Order ($)
              </label>
              <Input
                type="number"
                step="0.01"
                min="0"
                value={minOrderAmount}
                onChange={(e) => setMinOrderAmount(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground">
                Max Discount Cap ($)
              </label>
              <Input
                type="number"
                step="0.01"
                min="0"
                value={maxDiscountAmount}
                onChange={(e) => setMaxDiscountAmount(e.target.value)}
                placeholder="Optional"
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground">
                Usage Limit
              </label>
              <Input
                required
                type="number"
                min="1"
                value={usageLimit}
                onChange={(e) => setUsageLimit(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground">
                Per-User Limit
              </label>
              <Input
                required
                type="number"
                min="1"
                value={perUserLimit}
                onChange={(e) => setPerUserLimit(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-muted-foreground">
              Expiry Date
            </label>
            <Input
              required
              type="datetime-local"
              value={expiresAt}
              onChange={(e) => setExpiresAt(e.target.value)}
            />
          </div>

          <Button type="submit" disabled={submitting} className="w-full gap-1.5">
            <Plus className="h-4 w-4" />
            {submitting ? "Creating..." : "Create Coupon"}
          </Button>
        </form>

        <div className="overflow-x-auto rounded-2xl border border-border bg-card p-6 shadow-xs lg:col-span-7">
          <h2 className="mb-4 text-base font-bold text-foreground">
            Configured Coupons ({coupons.length})
          </h2>

          {loading ? (
            <p className="py-8 text-center text-sm text-muted-foreground">
              Loading coupons...
            </p>
          ) : coupons.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">
              No coupons created yet.
            </p>
          ) : (
            <table className="w-full min-w-[540px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-border text-xs uppercase text-muted-foreground">
                  <th className="py-2.5 pr-3">Code</th>
                  <th className="py-2.5 px-3">Discount</th>
                  <th className="py-2.5 px-3">Usage</th>
                  <th className="py-2.5 px-3">Per User</th>
                  <th className="py-2.5 px-3">Expires</th>
                  <th className="py-2.5 pl-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {coupons.map((c) => {
                  const expired = c?.expiresAt
                    ? new Date(c.expiresAt) <= new Date()
                    : false;
                  const active = c?.isActive !== false && !expired;
                  return (
                    <tr key={c.code}>
                      <td className="py-3 pr-3 font-mono font-bold text-foreground">
                        {c.code}
                      </td>
                      <td className="py-3 px-3">
                        {c.discountType === "fixed"
                          ? `$${Number(c.discountValue || 0).toFixed(2)}`
                          : `${Number(c.discountValue || 0)}%`}
                      </td>
                      <td className="py-3 px-3 font-mono text-xs">
                        {Number(c.usedCount || 0)} / {Number(c.usageLimit || 0)}
                      </td>
                      <td className="py-3 px-3 font-mono text-xs">
                        {Number(c.perUserLimit || 1)}
                      </td>
                      <td className="py-3 px-3 text-xs text-muted-foreground">
                        {formatDate(c.expiresAt)}
                      </td>
                      <td className="py-3 pl-3">
                        <span
                          className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-semibold uppercase ${
                            active
                              ? "bg-emerald-500/15 text-emerald-700"
                              : "bg-muted text-muted-foreground"
                          }`}
                        >
                          {expired ? "Expired" : active ? "Active" : "Inactive"}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </section>
    </DashboardPageShell>
  );
}
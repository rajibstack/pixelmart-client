"use client";

import { useCallback, useEffect, useState } from "react";
import {
  ShieldCheck,
  Users,
  Package,
  DollarSign,
  Store,
  Check,
  X,
  Sparkles,
  AlertCircle,
  CheckCircle2,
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

function extractList(payload, key) {
  if (Array.isArray(payload?.[key])) return payload[key];
  if (Array.isArray(payload?.data?.[key])) return payload.data[key];
  if (Array.isArray(payload?.data)) return payload.data;
  return [];
}

function normalizeStatus(value, fallback = "Pending") {
  const raw = String(value || fallback).trim().toLowerCase();
  if (raw === "approved" || raw === "approve") return "Approved";
  if (raw === "rejected" || raw === "reject") return "Rejected";
  if (raw === "pending") return "Pending";
  return fallback;
}

function StatusPill({ status }) {
  const normalized = normalizeStatus(status, "Pending");
  const styles =
    normalized === "Approved"
      ? "border-emerald-200 bg-emerald-50 text-emerald-700"
      : normalized === "Rejected"
        ? "border-rose-200 bg-rose-50 text-rose-700"
        : "border-amber-200 bg-amber-50 text-amber-700";

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${styles}`}
    >
      {normalized}
    </span>
  );
}

export default function AdminDashboardPage() {
  const [activeTab, setActiveTab] = useState("sellers");

  const [stats, setStats] = useState({
    gmv: 0,
    commission: 0,
    totalUsers: 0,
    pendingSellers: 0,
    pendingProducts: 0,
  });
  const [sellerApps, setSellerApps] = useState([]);
  const [products, setProducts] = useState([]);
  const [users, setUsers] = useState([]);
  const [rejectionReasons, setRejectionReasons] = useState({});
  const [busyId, setBusyId] = useState("");
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  const fetchAdminData = useCallback(async (isMountedRef) => {
    const fetchOpts = { credentials: "include", cache: "no-store" };
    const [overviewRes, sellersRes, productsRes, usersRes] = await Promise.all([
      fetch(`${API_BASE}/api/admin/overview`, fetchOpts),
      fetch(`${API_BASE}/api/admin/seller-applications`, fetchOpts),
      fetch(`${API_BASE}/api/admin/products`, fetchOpts),
      fetch(`${API_BASE}/api/admin/users`, fetchOpts),
    ]);

    if (isMountedRef && !isMountedRef.current) return;

    if (overviewRes.ok) {
      const payload = await overviewRes.json();
      const data = payload?.data || payload || {};
      setStats({
        gmv: data?.gmv ?? 0,
        commission: data?.commission ?? 0,
        totalUsers: data?.totalUsers ?? 0,
        pendingSellers: data?.pendingSellers ?? 0,
        pendingProducts: data?.pendingProducts ?? 0,
      });
    }

    if (sellersRes.ok) {
      const data = await sellersRes.json();
      const list = extractList(data, "applications");
      setSellerApps(
        list.map((item) => ({
          ...item,
          status: normalizeStatus(item.status ?? item.applicationStatus, "Pending"),
        }))
      );
    }

    if (productsRes.ok) {
      const data = await productsRes.json();
      const list = extractList(data, "products");
      setProducts(
        list.map((item) => ({
          ...item,
          status: normalizeStatus(item.status ?? item.moderationStatus, "Pending"),
        }))
      );
    }

    if (usersRes.ok) {
      const data = await usersRes.json();
      setUsers(extractList(data, "users"));
    }
  }, []);

  useEffect(() => {
    const mounted = { current: true };
    setLoading(true);
    fetchAdminData(mounted)
      .catch(() => {
        if (mounted.current) {
          setError("Could not load admin moderation data from backend.");
        }
      })
      .finally(() => {
        if (mounted.current) setLoading(false);
      });

    return () => {
      mounted.current = false;
    };
  }, [fetchAdminData]);

  async function handleSellerDecision(appId, decision) {
    setError("");
    setNotice("");
    setBusyId(appId);
    const normalizedDecision = normalizeStatus(decision, "Pending");
    const reason = (rejectionReasons[appId] || "").trim();

    if (normalizedDecision === "Rejected" && !reason) {
      setError("Provide a rejection reason before rejecting a seller application.");
      setBusyId("");
      return;
    }

    try {
      const res = await fetch(
        `${API_BASE}/api/admin/seller-applications/${encodeURIComponent(appId)}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({
            status: normalizedDecision,
            rejectionReason: normalizedDecision === "Rejected" ? reason : "",
          }),
        }
      );
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err?.message || "Action failed.");
      }

      const payload = await res.json().catch(() => ({}));
      const nextStatus = normalizeStatus(
        payload?.application?.status ?? payload?.status,
        normalizedDecision
      );

      setSellerApps((prev) =>
        prev.map((app) =>
          String(app._id || app.id) === String(appId)
            ? {
                ...app,
                status: nextStatus,
                rejectionReason: nextStatus === "Rejected" ? reason : "",
              }
            : app
        )
      );

      if (nextStatus === "Approved") {
        const targetApp = sellerApps.find(
          (app) => String(app._id || app.id) === String(appId)
        );
        if (targetApp?.userId) {
          setUsers((prev) =>
            prev.map((u) =>
              String(u.id || u._id) === String(targetApp.userId)
                ? { ...u, role: "seller" }
                : u
            )
          );
        }
      }

      setNotice(`Seller application marked as ${nextStatus}.`);
      await fetchAdminData();
    } catch (err) {
      setError(err?.message || "Failed to update seller application.");
    } finally {
      setBusyId("");
    }
  }

  async function handleProductAction(productId, payload, label) {
    setError("");
    setNotice("");
    setBusyId(productId);
    try {
      const normalizedPayload = payload?.status
        ? { ...payload, status: normalizeStatus(payload.status, "Pending") }
        : payload;

      const endpoint = normalizedPayload?.status
        ? `${API_BASE}/api/admin/products/${encodeURIComponent(productId)}/status`
        : `${API_BASE}/api/admin/products/${encodeURIComponent(productId)}`;

      const res = await fetch(endpoint, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(normalizedPayload),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err?.message || "Moderation failed.");
      }

      const responseData = await res.json().catch(() => ({}));
      const nextStatus = normalizedPayload?.status
        ? normalizeStatus(
            responseData?.product?.status ?? normalizedPayload.status,
            "Pending"
          )
        : undefined;

      setProducts((prev) =>
        prev.map((prod) =>
          String(prod._id || prod.id) === String(productId)
            ? {
                ...prod,
                ...normalizedPayload,
                ...(nextStatus ? { status: nextStatus } : {}),
              }
            : prod
        )
      );

      setNotice(`Product ${label}.`);
      await fetchAdminData();
    } catch (err) {
      setError(err?.message || "Could not update product status.");
    } finally {
      setBusyId("");
    }
  }

  async function handleUserRoleChange(userId, nextRole) {
    setError("");
    setNotice("");
    setBusyId(userId);
    try {
      const res = await fetch(
        `${API_BASE}/api/admin/users/${encodeURIComponent(userId)}/role`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ role: nextRole }),
        }
      );
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err?.message || "Role update failed.");
      }

      setUsers((prev) =>
        prev.map((u) =>
          String(u._id || u.id) === String(userId) ? { ...u, role: nextRole } : u
        )
      );

      setNotice(`User role updated to ${nextRole}.`);
      await fetchAdminData();
    } catch (err) {
      setError(err?.message || "Could not update user role.");
    } finally {
      setBusyId("");
    }
  }

  const kpiCards = [
    {
      label: "Gross Merchandise Value",
      value: `$${Number(stats.gmv).toFixed(2)}`,
      icon: DollarSign,
    },
    {
      label: "Platform Commission (10%)",
      value: `$${Number(stats.commission).toFixed(2)}`,
      icon: ShieldCheck,
    },
    { label: "Total Users", value: String(stats.totalUsers), icon: Users },
    {
      label: "Pending Sellers",
      value: String(stats.pendingSellers),
      icon: Store,
    },
    {
      label: "Pending Products",
      value: String(stats.pendingProducts),
      icon: Package,
    },
  ];

  return (
    <DashboardPageShell
      allowedRoles={["admin"]}
      loginNextPath="/dashboard/admin"
      backHref="/catalog"
      backLabel="View Catalog"
      loadingText="Verifying admin privileges..."
    >
      <section className="rounded-3xl border border-border bg-card p-6 shadow-xs">
        <Badge variant="secondary" className="font-mono text-[11px] uppercase">
          Admin Control Center
        </Badge>
        <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
          Marketplace{" "}
          <span className="bg-[image:var(--brand-gradient)] bg-clip-text text-transparent">
            Governance & Moderation
          </span>
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Approve seller applications, moderate digital assets, and manage role assignments.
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

      {notice && (
        <div
          role="status"
          className="flex items-center gap-2.5 rounded-xl border border-primary/30 bg-accent px-4 py-3 text-sm text-foreground"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 text-primary" />
          <span>{notice}</span>
        </div>
      )}

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-2xl border border-border bg-card p-4 shadow-xs"
            >
              <div className="flex items-center justify-between pb-2">
                <h2 className="text-xs font-medium text-muted-foreground">
                  {card.label}
                </h2>
                <Icon className="h-4 w-4 text-primary" />
              </div>
              <p className="text-xl font-extrabold tracking-tight text-foreground">
                {card.value}
              </p>
            </div>
          );
        })}
      </section>

      <div className="flex flex-wrap gap-2">
        <Button
          variant={activeTab === "sellers" ? "default" : "secondary"}
          onClick={() => setActiveTab("sellers")}
          className="h-9 px-4 text-xs"
        >
          Seller Applications ({sellerApps.length})
        </Button>
        <Button
          variant={activeTab === "products" ? "default" : "secondary"}
          onClick={() => setActiveTab("products")}
          className="h-9 px-4 text-xs"
        >
          Product Moderation ({products.length})
        </Button>
        <Button
          variant={activeTab === "users" ? "default" : "secondary"}
          onClick={() => setActiveTab("users")}
          className="h-9 px-4 text-xs"
        >
          User Roles ({users.length})
        </Button>
      </div>

      {activeTab === "sellers" && (
        <section className="rounded-2xl border border-border bg-card p-6 shadow-xs">
          <h2 className="mb-4 text-lg font-bold text-foreground">
            Seller Applications
          </h2>
          {loading ? (
            <p className="rounded-xl border border-dashed border-border bg-muted/30 p-8 text-center text-sm text-muted-foreground">
              Loading seller applications...
            </p>
          ) : sellerApps.length === 0 ? (
            <p className="rounded-xl border border-dashed border-border bg-muted/30 p-8 text-center text-sm text-muted-foreground">
              No seller applications found.
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Store</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Rejection Reason</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {sellerApps.map((app) => {
                  const appId = String(app._id || app.id);
                  const status = normalizeStatus(app.status, "Pending");
                  const isApproved = status === "Approved";
                  const isRejected = status === "Rejected";

                  return (
                    <TableRow key={appId}>
                      <TableCell>
                        <div className="font-semibold text-foreground">
                          {app.storeName}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {app.payoutEmail || app.email}
                        </div>
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {app.primaryCategory || "—"}
                      </TableCell>
                      <TableCell>
                        <StatusPill status={status} />
                      </TableCell>
                      <TableCell className="w-56">
                        <input
                          type="text"
                          value={rejectionReasons[appId] ?? app.rejectionReason ?? ""}
                          onChange={(e) =>
                            setRejectionReasons((prev) => ({
                              ...prev,
                              [appId]: e.target.value,
                            }))
                          }
                          placeholder="Reason if rejecting..."
                          className="h-8 w-full rounded-lg border border-border bg-background px-2.5 text-xs"
                        />
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button
                            disabled={busyId === appId || isApproved}
                            onClick={() => handleSellerDecision(appId, "Approved")}
                            className="h-8 px-2.5 text-xs"
                          >
                            <Check className="h-3.5 w-3.5" />
                            {isApproved ? "Approved" : "Approve"}
                          </Button>
                          <Button
                            variant="destructive"
                            disabled={busyId === appId || isRejected}
                            onClick={() => handleSellerDecision(appId, "Rejected")}
                            className="h-8 px-2.5 text-xs"
                          >
                            <X className="h-3.5 w-3.5" />
                            {isRejected ? "Rejected" : "Reject"}
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </section>
      )}

      {activeTab === "products" && (
        <section className="rounded-2xl border border-border bg-card p-6 shadow-xs">
          <h2 className="mb-4 text-lg font-bold text-foreground">
            Product Moderation
          </h2>
          {loading ? (
            <p className="rounded-xl border border-dashed border-border bg-muted/30 p-8 text-center text-sm text-muted-foreground">
              Loading products...
            </p>
          ) : products.length === 0 ? (
            <p className="rounded-xl border border-dashed border-border bg-muted/30 p-8 text-center text-sm text-muted-foreground">
              No products waiting for moderation.
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Product</TableHead>
                  <TableHead>Price</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {products.map((prod) => {
                  const id = String(prod._id || prod.id);
                  const status = normalizeStatus(prod.status, "Pending");
                  const isApproved = status === "Approved";
                  const isRejected = status === "Rejected";

                  return (
                    <TableRow key={id}>
                      <TableCell>
                        <div className="font-semibold text-foreground">
                          {prod.title}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {prod.category}
                        </div>
                      </TableCell>
                      <TableCell className="font-medium">${prod.price}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1.5">
                          <StatusPill status={status} />
                          {prod.featured && (
                            <span className="inline-flex items-center rounded-full border border-indigo-200 bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700">
                              Featured
                            </span>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button
                            disabled={busyId === id || isApproved}
                            onClick={() =>
                              handleProductAction(id, { status: "Approved" }, "approved")
                            }
                            className="h-8 px-2.5 text-xs"
                          >
                            {isApproved ? "Approved" : "Approve"}
                          </Button>
                          <Button
                            variant="destructive"
                            disabled={busyId === id || isRejected}
                            onClick={() =>
                              handleProductAction(id, { status: "Rejected" }, "rejected")
                            }
                            className="h-8 px-2.5 text-xs"
                          >
                            {isRejected ? "Rejected" : "Reject"}
                          </Button>
                          <Button
                            variant="secondary"
                            disabled={busyId === id}
                            onClick={() =>
                              handleProductAction(
                                id,
                                { featured: !prod.featured },
                                "featured toggled"
                              )
                            }
                            className="h-8 px-2.5 text-xs"
                          >
                            <Sparkles className="h-3.5 w-3.5" />
                            {prod.featured ? "Featured" : "Feature"}
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </section>
      )}

      {activeTab === "users" && (
        <section className="rounded-2xl border border-border bg-card p-6 shadow-xs">
          <h2 className="mb-4 text-lg font-bold text-foreground">User Roles</h2>
          {loading ? (
            <p className="rounded-xl border border-dashed border-border bg-muted/30 p-8 text-center text-sm text-muted-foreground">
              Loading users...
            </p>
          ) : users.length === 0 ? (
            <p className="rounded-xl border border-dashed border-border bg-muted/30 p-8 text-center text-sm text-muted-foreground">
              No users returned from the admin API.
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Current Role</TableHead>
                  <TableHead className="text-right">Change Role</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {users.map((u) => {
                  const uid = String(u._id || u.id);
                  return (
                    <TableRow key={uid}>
                      <TableCell className="font-semibold text-foreground">
                        {u.name}
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {u.email}
                      </TableCell>
                      <TableCell>
                        <StatusPill status={u.role || "buyer"} />
                      </TableCell>
                      <TableCell className="text-right">
                        <select
                          disabled={busyId === uid}
                          value={u.role || "buyer"}
                          onChange={(e) => handleUserRoleChange(uid, e.target.value)}
                          className="h-8 rounded-lg border border-border bg-background px-2.5 text-xs text-foreground"
                        >
                          <option value="buyer">buyer</option>
                          <option value="seller">seller</option>
                          <option value="admin">admin</option>
                        </select>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </section>
      )}
    </DashboardPageShell>
  );
}
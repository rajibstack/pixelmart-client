"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ShieldCheck,
  Users,
  Package,
  DollarSign,
  Store,
  Check,
  X,
  Sparkles,
  LogOut,
  AlertCircle,
  CheckCircle2,
  User,
} from "lucide-react";
import { Logo } from "@/components/layout/Logo";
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
import { authClient } from "@/lib/auth-client";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export default function AdminDashboardPage() {
  const router = useRouter();
  const [adminUser, setAdminUser] = useState(null);
  const [checking, setChecking] = useState(true);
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
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  async function fetchAdminData() {
    const [overviewRes, sellersRes, productsRes, usersRes] = await Promise.all([
      fetch(`${API_BASE}/api/admin/overview`, { credentials: "include" }),
      fetch(`${API_BASE}/api/admin/seller-applications`, { credentials: "include" }),
      fetch(`${API_BASE}/api/admin/products`, { credentials: "include" }),
      fetch(`${API_BASE}/api/admin/users`, { credentials: "include" }),
    ]);

    if (overviewRes.ok) {
      const data = await overviewRes.json();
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
      setSellerApps(Array.isArray(data?.applications) ? data.applications : []);
    }

    if (productsRes.ok) {
      const data = await productsRes.json();
      setProducts(Array.isArray(data?.products) ? data.products : []);
    }

    if (usersRes.ok) {
      const data = await usersRes.json();
      setUsers(Array.isArray(data?.users) ? data.users : []);
    }
  }

  useEffect(() => {
    let active = true;

    async function guardAndLoad() {
      try {
        const session = await authClient.getSession();
        if (!active) return;

        const currentUser = session?.data?.user || null;
        if (!currentUser) {
          router.replace("/login?next=/dashboard/admin");
          return;
        }

        if (currentUser.role === "seller") {
          router.replace("/dashboard/seller");
          return;
        }

        if (currentUser.role !== "admin") {
          router.replace("/dashboard/buyer");
          return;
        }

        setAdminUser(currentUser);
        await fetchAdminData();
      } catch {
        if (active) {
          setError("Could not load admin moderation data from backend.");
        }
      } finally {
        if (active) setChecking(false);
      }
    }

    guardAndLoad();
    return () => {
      active = false;
    };
  }, [router]);

  async function handleSellerDecision(appId, decision) {
    setError("");
    setNotice("");
    setBusyId(appId);
    const reason = (rejectionReasons[appId] || "").trim();

    if (decision === "Rejected" && !reason) {
      setError("Provide a rejection reason before rejecting a seller application.");
      setBusyId("");
      return;
    }

    try {
      const res = await fetch(`${API_BASE}/api/admin/seller-applications/${appId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          status: decision,
          rejectionReason: decision === "Rejected" ? reason : undefined,
        }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err?.message || "Action failed.");
      }
      setNotice(`Seller application marked as ${decision}.`);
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
      const res = await fetch(`${API_BASE}/api/admin/products/${productId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err?.message || "Moderation failed.");
      }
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
      const res = await fetch(`${API_BASE}/api/admin/users/${userId}/role`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ role: nextRole }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err?.message || "Role update failed.");
      }
      setNotice(`User role updated to ${nextRole}.`);
      await fetchAdminData();
    } catch (err) {
      setError(err?.message || "Could not update user role.");
    } finally {
      setBusyId("");
    }
  }

  async function handleSignOut() {
    await authClient.signOut();
    router.replace("/login");
  }

  if (checking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-muted/30 text-sm text-muted-foreground">
        Verifying admin privileges...
      </div>
    );
  }

  const kpiCards = [
    { label: "Gross Merchandise Value", value: `$${Number(stats.gmv).toFixed(2)}`, icon: DollarSign },
    { label: "Platform Commission (10%)", value: `$${Number(stats.commission).toFixed(2)}`, icon: ShieldCheck },
    { label: "Total Users", value: String(stats.totalUsers), icon: Users },
    { label: "Pending Sellers", value: String(stats.pendingSellers), icon: Store },
    { label: "Pending Products", value: String(stats.pendingProducts), icon: Package },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-muted/30 text-foreground">
      <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-6">
            <Logo />
            <Link
              href="/catalog"
              className="rounded-lg px-3 py-1.5 text-sm font-medium text-muted-foreground transition hover:bg-muted hover:text-foreground"
            >
              View Catalog
            </Link>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden items-center gap-2 text-xs text-muted-foreground sm:flex">
              <User className="h-4 w-4 text-primary" />
              <span>{adminUser?.name || adminUser?.email}</span>
            </div>
            <Button variant="ghost" onClick={handleSignOut} className="h-9 px-3">
              <LogOut className="h-4 w-4" />
              <span>Logout</span>
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6 px-4 py-8 sm:px-6 lg:px-8">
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
            Approve seller applications, moderate digital assets, and manage role
            assignments.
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
                  <h2 className="text-xs font-medium text-muted-foreground">{card.label}</h2>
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
            <h2 className="mb-4 text-lg font-bold text-foreground">Seller Applications</h2>
            {sellerApps.length === 0 ? (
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
                  {sellerApps.map((app) => (
                    <TableRow key={app._id || app.id}>
                      <TableCell>
                        <div className="font-semibold text-foreground">{app.storeName}</div>
                        <div className="text-xs text-muted-foreground">{app.payoutEmail}</div>
                      </TableCell>
                      <TableCell className="text-muted-foreground">{app.primaryCategory}</TableCell>
                      <TableCell>
                        <Badge variant={app.status === "Approved" ? "default" : "secondary"}>
                          {app.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="w-56">
                        <input
                          type="text"
                          value={rejectionReasons[app._id || app.id] || ""}
                          onChange={(e) =>
                            setRejectionReasons((prev) => ({
                              ...prev,
                              [app._id || app.id]: e.target.value,
                            }))
                          }
                          placeholder="Reason if rejecting..."
                          className="h-8 w-full rounded-lg border border-border bg-background px-2.5 text-xs"
                        />
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button
                            disabled={busyId === (app._id || app.id)}
                            onClick={() => handleSellerDecision(app._id || app.id, "Approved")}
                            className="h-8 px-2.5 text-xs"
                          >
                            <Check className="h-3.5 w-3.5" />
                            Approve
                          </Button>
                          <Button
                            variant="destructive"
                            disabled={busyId === (app._id || app.id)}
                            onClick={() => handleSellerDecision(app._id || app.id, "Rejected")}
                            className="h-8 px-2.5 text-xs"
                          >
                            <X className="h-3.5 w-3.5" />
                            Reject
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </section>
        )}

        {activeTab === "products" && (
          <section className="rounded-2xl border border-border bg-card p-6 shadow-xs">
            <h2 className="mb-4 text-lg font-bold text-foreground">Product Moderation</h2>
            {products.length === 0 ? (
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
                    const id = prod._id || prod.id;
                    return (
                      <TableRow key={id}>
                        <TableCell>
                          <div className="font-semibold text-foreground">{prod.title}</div>
                          <div className="text-xs text-muted-foreground">{prod.category}</div>
                        </TableCell>
                        <TableCell className="font-medium">${prod.price}</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1.5">
                            <Badge variant={prod.status === "Approved" ? "default" : "secondary"}>
                              {prod.status}
                            </Badge>
                            {prod.featured && <Badge variant="outline">Featured</Badge>}
                          </div>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            <Button
                              disabled={busyId === id}
                              onClick={() => handleProductAction(id, { status: "Approved" }, "approved")}
                              className="h-8 px-2.5 text-xs"
                            >
                              Approve
                            </Button>
                            <Button
                              variant="destructive"
                              disabled={busyId === id}
                              onClick={() => handleProductAction(id, { status: "Rejected" }, "rejected")}
                              className="h-8 px-2.5 text-xs"
                            >
                              Reject
                            </Button>
                            <Button
                              variant="secondary"
                              disabled={busyId === id}
                              onClick={() =>
                                handleProductAction(id, { featured: !prod.featured }, "featured toggled")
                              }
                              className="h-8 px-2.5 text-xs"
                            >
                              <Sparkles className="h-3.5 w-3.5" />
                              Feature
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
            {users.length === 0 ? (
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
                    const uid = u._id || u.id;
                    return (
                      <TableRow key={uid}>
                        <TableCell className="font-semibold text-foreground">{u.name}</TableCell>
                        <TableCell className="text-muted-foreground">{u.email}</TableCell>
                        <TableCell>
                          <Badge variant="secondary">{u.role || "buyer"}</Badge>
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
      </main>
    </div>
  );
}
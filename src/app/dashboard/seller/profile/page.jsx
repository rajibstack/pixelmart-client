"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Save, AlertCircle, CheckCircle2, ExternalLink } from "lucide-react";
import { DashboardPageShell } from "@/components/layout/DashboardPageShell";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

function SellerProfileEditor({ user, onSaved }) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [profile, setProfile] = useState({
    name: user?.name || "",
    email: user?.email || "",
    role: user?.role || "seller",
    image: user?.image || "",
    phone: user?.phone || "",
    bio: user?.bio || "",
  });

  useEffect(() => {
    setProfile({
      name: user?.name || "",
      email: user?.email || "",
      role: user?.role || "seller",
      image: user?.image || "",
      phone: user?.phone || "",
      bio: user?.bio || "",
    });
  }, [user]);

  async function handleSave(e) {
    e.preventDefault();
    setError("");
    setNotice("");
    setSaving(true);
    try {
      const payload = {
        name: profile.name.trim(),
        image: profile.image.trim(),
        phone: profile.phone.trim(),
        bio: profile.bio.trim(),
      };
      const res = await fetch(`${API_BASE}/api/seller/profile`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.message || "Failed to update profile.");
      onSaved?.(payload);
      setNotice("Seller profile updated.");
    } catch (err) {
      setError(err?.message || "Could not save profile.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      {error && (
        <div className="flex items-center gap-2.5 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}
      {notice && (
        <div className="flex items-center gap-2.5 rounded-xl border border-primary/30 bg-accent px-4 py-3 text-sm text-foreground">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-primary" />
          <span>{notice}</span>
        </div>
      )}

      <form
        onSubmit={handleSave}
        className="space-y-4 rounded-3xl border border-border bg-card p-6 shadow-xs"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-semibold">Display Name</label>
            <input
              value={profile.name}
              onChange={(e) => setProfile((p) => ({ ...p, name: e.target.value }))}
              className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold">Email (Locked)</label>
            <input
              disabled
              value={profile.email}
              className="w-full rounded-xl border border-border bg-muted px-3.5 py-2.5 text-sm text-muted-foreground"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold">Profile Image URL</label>
            <input
              value={profile.image}
              onChange={(e) => setProfile((p) => ({ ...p, image: e.target.value }))}
              className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold">Phone</label>
            <input
              value={profile.phone}
              onChange={(e) => setProfile((p) => ({ ...p, phone: e.target.value }))}
              className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-xs font-semibold">Bio</label>
            <textarea
              rows={4}
              value={profile.bio}
              onChange={(e) => setProfile((p) => ({ ...p, bio: e.target.value }))}
              className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm"
            />
          </div>
        </div>

        <div className="flex justify-end">
          <Button type="submit" disabled={saving} className="h-10 px-5">
            <Save className="h-4 w-4" />
            {saving ? "Saving..." : "Save Profile"}
          </Button>
        </div>
      </form>
    </>
  );
}

export default function SellerProfilePage() {
  const [approvedProducts, setApprovedProducts] = useState([]);
  const [overrideProfile, setOverrideProfile] = useState(null);

  useEffect(() => {
    let active = true;
    async function loadApproved() {
      try {
        const res = await fetch(`${API_BASE}/api/seller/products`, {
          credentials: "include",
          cache: "no-store",
        });
        if (!res.ok) return;
        const data = await res.json().catch(() => ({}));
        const list = data?.products ?? data?.data?.products ?? data?.data ?? [];
        if (active && Array.isArray(list)) {
          setApprovedProducts(
            list.filter((p) => String(p.status || "").toLowerCase() === "approved")
          );
        }
      } catch {
        // ignore
      }
    }
    loadApproved();
    return () => {
      active = false;
    };
  }, []);

  return (
    <DashboardPageShell
      allowedRoles={["seller"]}
      loginNextPath="/dashboard/seller/profile"
      backHref="/dashboard/seller"
      backLabel="Overview"
      loadingText="Loading seller profile..."
    >
      {(user) => {
        const activeUser = { ...user, ...(overrideProfile || {}) };
        return (
          <div className="mx-auto flex w-full max-w-5xl flex-col gap-6">
            <section className="rounded-3xl border border-border bg-card p-6 shadow-xs">
              <Badge variant="secondary" className="font-mono text-[11px] uppercase">
                Creator Identity
              </Badge>
              <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
                Seller Profile
              </h1>
              <p className="mt-1 text-sm text-muted-foreground">
                Role and account status are managed by the platform and cannot be self-edited.
              </p>
            </section>

            <SellerProfileEditor
              user={activeUser}
              onSaved={(patch) => setOverrideProfile((prev) => ({ ...(prev || {}), ...patch }))}
            />

            <section className="rounded-3xl border border-border bg-card p-6 shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  {activeUser?.image ? (
                    <img
                      src={activeUser.image}
                      alt={activeUser.name || "Creator"}
                      className="h-12 w-12 rounded-full border border-border object-cover"
                    />
                  ) : (
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary font-bold text-primary-foreground">
                      {(activeUser?.name || "S").slice(0, 1).toUpperCase()}
                    </div>
                  )}
                  <div>
                    <h2 className="text-lg font-bold text-foreground">
                      Public Profile: {activeUser?.name || "Seller"}
                    </h2>
                    <p className="text-xs text-muted-foreground">
                      {activeUser?.bio || "No bio added yet."}
                    </p>
                  </div>
                </div>
                {activeUser?.phone && (
                  <span className="text-xs text-muted-foreground">{activeUser.phone}</span>
                )}
              </div>

              <h3 className="mt-6 mb-3 text-sm font-bold uppercase tracking-wider text-muted-foreground">
                Approved Public Listings ({approvedProducts.length})
              </h3>
              {approvedProducts.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  No approved products live in the catalog yet.
                </p>
              ) : (
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {approvedProducts.map((prod) => {
                    const id = String(prod._id || prod.id);
                    return (
                      <Link
                        key={id}
                        href={`/catalog/${encodeURIComponent(id)}`}
                        className="flex items-center justify-between rounded-2xl border border-border bg-background p-4 transition hover:border-primary"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-foreground">
                            {prod.title}
                          </p>
                          <p className="text-xs text-primary">
                            ${Number(prod.discountPrice ?? prod.price ?? 0).toFixed(2)}
                          </p>
                        </div>
                        <ExternalLink className="h-4 w-4 shrink-0 text-muted-foreground" />
                      </Link>
                    );
                  })}
                </div>
              )}
            </section>
          </div>
        );
      }}
    </DashboardPageShell>
  );
}
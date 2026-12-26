"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Save, AlertCircle, CheckCircle2, ExternalLink } from "lucide-react";
import { DashboardPageShell } from "@/components/layout/DashboardPageShell";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";

const API_BASE = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000").replace(
  /\/+$/,
  ""
);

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
    <div className="space-y-5">
      {error && (
        <div className="flex items-center gap-2.5 rounded-2xl border border-destructive/30 bg-destructive/10 px-4 py-3.5 text-sm text-destructive">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}
      {notice && (
        <div className="flex items-center gap-2.5 rounded-2xl border border-primary/30 bg-accent px-4 py-3.5 text-sm text-foreground">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-primary" />
          <span>{notice}</span>
        </div>
      )}

      <form
        onSubmit={handleSave}
        className="space-y-6 rounded-3xl border border-border bg-card p-6 shadow-xs sm:p-7"
      >
        <div className="grid gap-5 sm:grid-cols-2">
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-foreground">
              Display Name
            </label>
            <input
              value={profile.name}
              onChange={(e) => setProfile((p) => ({ ...p, name: e.target.value }))}
              className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-foreground"
            />
          </div>
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-foreground">
              Email (Locked)
            </label>
            <input
              disabled
              value={profile.email}
              className="w-full rounded-xl border border-border bg-muted px-3.5 py-2.5 text-sm text-muted-foreground"
            />
          </div>
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-foreground">
              Profile Image URL
            </label>
            <input
              value={profile.image}
              onChange={(e) => setProfile((p) => ({ ...p, image: e.target.value }))}
              className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-foreground"
            />
          </div>
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-foreground">Phone</label>
            <input
              value={profile.phone}
              onChange={(e) => setProfile((p) => ({ ...p, phone: e.target.value }))}
              className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-foreground"
            />
          </div>
          <div className="space-y-2 sm:col-span-2">
            <label className="block text-xs font-semibold text-foreground">Bio</label>
            <textarea
              rows={4}
              value={profile.bio}
              onChange={(e) => setProfile((p) => ({ ...p, bio: e.target.value }))}
              className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-foreground"
            />
          </div>
        </div>

        <div className="flex justify-end border-t border-border pt-5">
          <Button type="submit" disabled={saving} className="h-10 px-5">
            <Save className="h-4 w-4" />
            {saving ? "Saving..." : "Save Profile"}
          </Button>
        </div>
      </form>
    </div>
  );
}

export default function SellerProfilePage() {
  const [approvedProducts, setApprovedProducts] = useState([]);
  const [overrideProfile, setOverrideProfile] = useState(null);
  const [imgError, setImgError] = useState(false);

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
        const showAvatar = Boolean(activeUser?.image) && !imgError;

        return (
          <div className="mx-auto flex w-full max-w-5xl min-w-0 flex-col space-y-7">
            <section className="rounded-3xl border border-border bg-card p-6 shadow-xs sm:p-7">
              <Badge variant="secondary" className="font-mono text-[11px] uppercase">
                Creator Identity
              </Badge>
              <h1 className="mt-2.5 text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
                Seller Profile
              </h1>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                Role and account status are managed by the platform and cannot be self-edited.
              </p>
            </section>

            <SellerProfileEditor
              user={activeUser}
              onSaved={(patch) => {
                setImgError(false);
                setOverrideProfile((prev) => ({ ...(prev || {}), ...patch }));
              }}
            />

            <section className="space-y-5 rounded-3xl border border-border bg-card p-6 shadow-xs sm:p-7">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex min-w-0 items-center gap-3.5">
                  {showAvatar ? (
                    <img
                      src={activeUser.image}
                      alt={activeUser.name || "Creator"}
                      onError={() => setImgError(true)}
                      className="h-12 w-12 shrink-0 rounded-full border border-border object-cover"
                    />
                  ) : (
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary font-bold text-primary-foreground">
                      {(activeUser?.name || "S").slice(0, 1).toUpperCase()}
                    </div>
                  )}
                  <div className="min-w-0 space-y-0.5">
                    <h2 className="truncate text-lg font-bold text-foreground">
                      Public Profile: {activeUser?.name || "Seller"}
                    </h2>
                    <p className="text-xs leading-relaxed text-muted-foreground">
                      {activeUser?.bio || "No bio added yet."}
                    </p>
                  </div>
                </div>
                {activeUser?.phone && (
                  <span className="text-xs text-muted-foreground">{activeUser.phone}</span>
                )}
              </div>

              <div className="space-y-3 border-t border-border pt-5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Approved Public Listings ({approvedProducts.length})
                </h3>
                {approvedProducts.length === 0 ? (
                  <p className="text-sm text-muted-foreground">
                    No approved products live in the catalog yet.
                  </p>
                ) : (
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {approvedProducts.map((prod) => {
                      const id = String(prod._id || prod.id);
                      return (
                        <Link
                          key={id}
                          href={`/catalog/${encodeURIComponent(id)}`}
                          className="flex min-w-0 items-center justify-between gap-3 rounded-2xl border border-border bg-background p-4 transition hover:border-primary"
                        >
                          <div className="min-w-0 space-y-0.5">
                            <p className="truncate text-sm font-semibold text-foreground">
                              {prod.title}
                            </p>
                            <p className="text-xs font-medium text-primary">
                              ${Number(prod.discountPrice ?? prod.price ?? 0).toFixed(2)}
                            </p>
                          </div>
                          <ExternalLink className="h-4 w-4 shrink-0 text-muted-foreground" />
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>
            </section>
          </div>
        );
      }}
    </DashboardPageShell>
  );
}

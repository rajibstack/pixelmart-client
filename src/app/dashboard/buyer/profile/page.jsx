"use client";

import { useEffect, useState } from "react";
import { Save, AlertCircle, CheckCircle2 } from "lucide-react";
import { DashboardPageShell } from "@/components/layout/DashboardPageShell";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";

const API_BASE = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000").replace(
  /\/+$/,
  ""
);

function BuyerProfileEditor({ user }) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [profile, setProfile] = useState({
    name: user?.name || "",
    email: user?.email || "",
    image: user?.image || "",
    phone: user?.phone || "",
    bio: user?.bio || "",
  });

  useEffect(() => {
    setProfile({
      name: user?.name || "",
      email: user?.email || "",
      image: user?.image || "",
      phone: user?.phone || "",
      bio: user?.bio || "",
    });
  }, [user]);

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const res = await fetch(`${API_BASE}/api/buyer/profile`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          name: profile.name.trim(),
          image: profile.image.trim(),
          phone: profile.phone.trim(),
          bio: profile.bio.trim(),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.message || "Failed to update profile.");
      setNotice("Profile updated.");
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
              rows={3}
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

export default function BuyerProfilePage() {
  return (
    <DashboardPageShell
      allowedRoles={["buyer", "seller", "admin"]}
      loginNextPath="/dashboard/buyer/profile"
      loadingText="Loading buyer profile..."
    >
      {(user) => (
        <div className="mx-auto flex w-full max-w-5xl min-w-0 flex-col space-y-7">
          <section className="rounded-3xl border border-border bg-card p-6 shadow-xs sm:p-7">
            <Badge variant="secondary" className="font-mono text-[11px] uppercase">
              Account Identity
            </Badge>
            <h1 className="mt-2.5 text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
              My Profile
            </h1>
          </section>
          <BuyerProfileEditor user={user} />
        </div>
      )}
    </DashboardPageShell>
  );
}
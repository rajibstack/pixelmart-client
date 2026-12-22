"use client";

import { useEffect, useState } from "react";
import { Save } from "lucide-react";
import { DashboardPageShell } from "@/components/layout/DashboardPageShell";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

function BuyerProfileForm({ user }) {
  const [name, setName] = useState(user?.name || "");
  const [image, setImage] = useState(user?.image || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [bio, setBio] = useState(user?.bio || "");
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    setName(user?.name || "");
    setImage(user?.image || "");
    setPhone(user?.phone || "");
    setBio(user?.bio || "");
  }, [user]);

  async function handleSave(e) {
    e.preventDefault();
    setStatus("");
    setError("");
    setSaving(true);
    try {
      const res = await fetch(`${API_BASE}/api/buyer/profile`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          name: name.trim(),
          image: image.trim(),
          phone: phone.trim(),
          bio: bio.trim(),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data?.message || "Could not update profile.");
        return;
      }
      setStatus("Profile updated.");
    } catch {
      setError("Network error while updating profile.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form
      onSubmit={handleSave}
      className="space-y-4 rounded-3xl border border-border bg-card p-6 shadow-xs"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Name"
          className="rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm"
        />
        <input
          disabled
          value={user?.email || ""}
          className="rounded-xl border border-border bg-muted px-3.5 py-2.5 text-sm text-muted-foreground"
        />
        <input
          value={image}
          onChange={(e) => setImage(e.target.value)}
          placeholder="Profile Image URL"
          className="rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm"
        />
        <input
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="Phone"
          className="rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm"
        />
        <textarea
          rows={4}
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          placeholder="Bio"
          className="rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm sm:col-span-2"
        />
      </div>
      {error && <p className="text-sm text-destructive">{error}</p>}
      {status && <p className="text-sm text-primary">{status}</p>}
      <Button type="submit" disabled={saving} className="h-10 px-5">
        <Save className="h-4 w-4" />
        {saving ? "Saving..." : "Save Profile"}
      </Button>
    </form>
  );
}

export default function BuyerProfilePage() {
  return (
    <DashboardPageShell
      allowedRoles={["buyer"]}
      loginNextPath="/dashboard/buyer/profile"
      backHref="/dashboard/buyer"
    >
      {(user) => (
        <>
          <section className="rounded-3xl border border-border bg-card p-6 shadow-xs">
            <Badge variant="secondary" className="font-mono text-[11px] uppercase">
              Account
            </Badge>
            <h1 className="mt-2 text-2xl font-extrabold sm:text-3xl">Buyer Profile</h1>
          </section>
          <BuyerProfileForm user={user} />
        </>
      )}
    </DashboardPageShell>
  );
}
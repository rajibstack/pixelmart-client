"use client";

import { useEffect, useState } from "react";
import { DashboardPageShell } from "@/components/layout/DashboardPageShell";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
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

function normalizeStatus(status) {
  const raw = String(status || "Pending").trim().toLowerCase();
  if (raw === "approved") return "Approved";
  if (raw === "rejected") return "Rejected";
  return "Pending";
}

export default function AdminSellersPage() {
  const [apps, setApps] = useState([]);
  const [reasons, setReasons] = useState({});
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState("");
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  async function loadApps() {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/admin/seller-applications`, {
        credentials: "include",
        cache: "no-store",
      });
      if (!res.ok) throw new Error("Failed to load seller applications.");
      const d = await res.json();
      setApps(extractList(d, "applications"));
      setError("");
    } catch (e) {
      setError(e?.message || "Could not fetch applications.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadApps().catch(() => {});
  }, []);

  async function decide(id, status) {
    setError("");
    setNotice("");
    const key = String(id);
    const rejectionReason = (reasons[key] || "").trim();

    if (status === "Rejected" && !rejectionReason) {
      setError("Enter a rejection reason before rejecting a seller application.");
      return;
    }

    setBusyId(key);
    try {
      const res = await fetch(
        `${API_BASE}/api/admin/seller-applications/${encodeURIComponent(key)}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({
            status,
            rejectionReason: status === "Rejected" ? rejectionReason : "",
          }),
        }
      );
      const d = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(d?.message || "Failed to update application.");
      setNotice(
        status === "Approved"
          ? "Application approved and user role updated to Seller."
          : "Application rejected."
      );
      await loadApps();
    } catch (e) {
      setError(e?.message || "Action failed.");
    } finally {
      setBusyId("");
    }
  }

  return (
    <DashboardPageShell
      allowedRoles={["admin"]}
      loginNextPath="/dashboard/admin/sellers"
    >
      <section className="rounded-3xl border border-border bg-card p-6 shadow-xs">
        <Badge variant="secondary" className="font-mono text-[11px] uppercase">
          Onboarding
        </Badge>
        <h1 className="mt-2 text-2xl font-extrabold sm:text-3xl">Seller Applications</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Approving an application promotes the applicant to Seller and unlocks Seller Dashboard access.
        </p>
      </section>

      <section className="rounded-2xl border border-border bg-card p-6 shadow-xs">
        {error && (
          <p className="mb-4 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
            {error}
          </p>
        )}
        {notice && (
          <p className="mb-4 rounded-xl border border-primary/30 bg-accent px-4 py-3 text-sm text-foreground">
            {notice}
          </p>
        )}

        {loading ? (
          <p className="py-8 text-center text-sm text-muted-foreground">
            Loading applications...
          </p>
        ) : apps.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted-foreground">
            No seller applications found.
          </p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Store & Bio</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Rejection Reason</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {apps.map((a, i) => {
                const id = String(a._id || a.id || i);
                const status = normalizeStatus(a.status ?? a.applicationStatus);
                return (
                  <TableRow key={id}>
                    <TableCell>
                      <div className="font-semibold">{a.storeName || "—"}</div>
                      <div className="text-xs text-muted-foreground">
                        {a.email || a.payoutEmail || a.userId || "—"}
                      </div>
                      {a.bio && (
                        <p className="mt-1 max-w-xs text-xs text-muted-foreground">
                          {a.bio}
                        </p>
                      )}
                    </TableCell>
                    <TableCell>{a.primaryCategory || "—"}</TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          status === "Approved"
                            ? "default"
                            : status === "Rejected"
                              ? "destructive"
                              : "secondary"
                        }
                      >
                        {status}
                      </Badge>
                    </TableCell>
                    <TableCell className="w-56">
                      <input
                        type="text"
                        value={reasons[id] ?? a.rejectionReason ?? ""}
                        onChange={(e) =>
                          setReasons((prev) => ({ ...prev, [id]: e.target.value }))
                        }
                        placeholder="Required if rejecting..."
                        className="h-8 w-full rounded-lg border border-border bg-background px-2.5 text-xs"
                      />
                    </TableCell>
                    <TableCell className="space-x-2 text-right">
                      <Button
                        disabled={busyId === id || status === "Approved"}
                        onClick={() => decide(id, "Approved")}
                        className="h-8 text-xs"
                      >
                        Approve
                      </Button>
                      <Button
                        variant="secondary"
                        disabled={busyId === id || status === "Rejected"}
                        onClick={() => decide(id, "Rejected")}
                        className="h-8 text-xs text-destructive"
                      >
                        Reject
                      </Button>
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
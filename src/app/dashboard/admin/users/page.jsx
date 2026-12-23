"use client";

import { useEffect, useMemo, useState } from "react";
import { Eye, X } from "lucide-react";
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

export default function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [selectedUser, setSelectedUser] = useState(null);

  async function loadUsers() {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/admin/users`, {
        credentials: "include",
        cache: "no-store",
      });
      if (!res.ok) throw new Error("Failed to load users.");
      const d = await res.json();
      setUsers(extractList(d, "users"));
      setError("");
    } catch (e) {
      setError(e?.message || "Could not fetch users.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadUsers().catch(() => {});
  }, []);

  const activeAdminCount = useMemo(
    () =>
      users.filter(
        (u) => String(u.role || "").toLowerCase() === "admin" && !Boolean(u.banned)
      ).length,
    [users]
  );

  async function handleRoleChange(u, nextRole) {
    setError("");
    setNotice("");
    const id = String(u.id || u._id);
    const isLastActiveAdmin =
      String(u.role || "").toLowerCase() === "admin" &&
      !Boolean(u.banned) &&
      activeAdminCount <= 1 &&
      nextRole !== "admin";

    if (isLastActiveAdmin) {
      setError("Cannot demote the only active Admin account.");
      return;
    }

    setBusyId(id);
    try {
      const res = await fetch(`${API_BASE}/api/admin/users/${encodeURIComponent(id)}/role`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ role: nextRole }),
      });
      const d = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(d?.message || "Failed to update role.");
      setNotice(`Role updated to ${nextRole}.`);
      await loadUsers();
    } catch (e) {
      setError(e?.message || "Role update failed.");
    } finally {
      setBusyId("");
    }
  }

  async function toggleBlock(u) {
    setError("");
    setNotice("");
    const id = String(u.id || u._id);
    const blocked = !Boolean(u.banned);

    if (
      blocked &&
      String(u.role || "").toLowerCase() === "admin" &&
      activeAdminCount <= 1
    ) {
      setError("Cannot block the only active Admin account.");
      return;
    }

    setBusyId(id);
    try {
      const res = await fetch(
        `${API_BASE}/api/admin/users/${encodeURIComponent(id)}/status`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ banned: blocked }),
        }
      );
      const d = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(d?.message || "Failed to update user status.");
      setNotice(blocked ? "User blocked across all platform actions." : "User unblocked.");
      await loadUsers();
    } catch (e) {
      setError(e?.message || "Action failed.");
    } finally {
      setBusyId("");
    }
  }

  return (
    <DashboardPageShell
      allowedRoles={["admin"]}
      loginNextPath="/dashboard/admin/users"
    >
      <section className="rounded-3xl border border-border bg-card p-6 shadow-xs">
        <Badge variant="secondary" className="font-mono text-[11px] uppercase">
          RBAC
        </Badge>
        <h1 className="mt-2 text-2xl font-extrabold sm:text-3xl">User Management</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Blocked users lose access to purchasing, selling, uploads, and protected dashboards.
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
          <p className="py-8 text-center text-sm text-muted-foreground">Loading users...</p>
        ) : users.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted-foreground">No users found.</p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Account Status</TableHead>
                <TableHead>Registered</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {users.map((u, i) => {
                const id = String(u.id || u._id || i);
                const role = String(u.role || "buyer").toLowerCase();
                const isLastAdmin = role === "admin" && !u.banned && activeAdminCount <= 1;
                const regDate =
                  u.createdAt || u.registeredAt
                    ? new Date(u.createdAt || u.registeredAt).toLocaleDateString()
                    : "-";

                return (
                  <TableRow key={id}>
                    <TableCell className="font-semibold">{u.name || "—"}</TableCell>
                    <TableCell>{u.email}</TableCell>
                    <TableCell>
                      <select
                        disabled={busyId === id}
                        value={role}
                        onChange={(e) => handleRoleChange(u, e.target.value)}
                        className="h-8 rounded-lg border border-border bg-background px-2 text-xs"
                      >
                        <option value="buyer">buyer</option>
                        <option value="seller">seller</option>
                        <option value="admin">admin</option>
                      </select>
                    </TableCell>
                    <TableCell>
                      <Badge variant={u.banned ? "destructive" : "default"}>
                        {u.banned ? "Blocked" : "Active"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">{regDate}</TableCell>
                    <TableCell className="space-x-1.5 text-right">
                      <Button
                        variant="secondary"
                        onClick={() => setSelectedUser(u)}
                        className="h-8 px-2.5 text-xs"
                      >
                        <Eye className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        variant="secondary"
                        disabled={busyId === id || (!u.banned && isLastAdmin)}
                        onClick={() => toggleBlock(u)}
                        className="h-8 text-xs"
                      >
                        {u.banned ? "Unblock" : "Block"}
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        )}
      </section>

      {selectedUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-lg">
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-lg font-bold">{selectedUser.name || "User"}</h2>
                <p className="text-xs text-muted-foreground">{selectedUser.email}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedUser(null)}
                className="rounded-lg p-1 hover:bg-muted"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-4 space-y-1.5 font-mono text-xs">
              <p>ID: {String(selectedUser.id || selectedUser._id)}</p>
              <p>Role: {selectedUser.role || "buyer"}</p>
              <p>Status: {selectedUser.banned ? "Blocked" : "Active"}</p>
              <p>Phone: {selectedUser.phone || "—"}</p>
            </div>
          </div>
        </div>
      )}
    </DashboardPageShell>
  );
}
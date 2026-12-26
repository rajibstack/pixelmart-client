"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Eye, X } from "lucide-react";
import { DashboardPageShell } from "@/components/layout/DashboardPageShell";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { useModalDismiss } from "@/hooks/useModalDismiss";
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

function getUserKey(u, fallbackIndex = 0) {
  return String(u?.id || u?._id || fallbackIndex);
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [selectedUser, setSelectedUser] = useState(null);

  useModalDismiss(Boolean(selectedUser), () => setSelectedUser(null));

  const loadUsers = useCallback(async (showSpinner = false) => {
    if (showSpinner) setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/admin/users`, {
        credentials: "include",
        cache: "no-store",
      });
      const d = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(d?.message || "Failed to load users.");
      setUsers(extractList(d, "users"));
      setError("");
    } catch (e) {
      setError(e?.message || "Could not fetch users.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUsers(true).catch(() => {});
  }, [loadUsers]);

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
    const id = getUserKey(u);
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

      const updatedUser = d?.user || d?.data || null;
      setUsers((prev) =>
        prev.map((item) =>
          getUserKey(item) === id
            ? { ...item, ...(updatedUser || {}), role: updatedUser?.role || nextRole }
            : item
        )
      );
      setNotice(`Role updated to ${nextRole}.`);
    } catch (e) {
      setError(e?.message || "Role update failed.");
    } finally {
      setBusyId("");
    }
  }

  async function toggleBlock(u) {
    setError("");
    setNotice("");
    const id = getUserKey(u);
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

      const updatedUser = d?.user || d?.data || null;
      const nextBanned =
        typeof updatedUser?.banned === "boolean" ? updatedUser.banned : blocked;

      setUsers((prev) =>
        prev.map((item) =>
          getUserKey(item) === id
            ? { ...item, ...(updatedUser || {}), banned: nextBanned }
            : item
        )
      );
      setNotice(
        nextBanned ? "User blocked across all platform actions." : "User unblocked."
      );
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
      <div className="min-w-0 space-y-7">
        <section className="rounded-3xl border border-border bg-card p-6 shadow-xs sm:p-7">
          <Badge variant="secondary" className="font-mono text-[11px] uppercase">
            RBAC
          </Badge>
          <h1 className="mt-2.5 text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
            User Management
          </h1>
          <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
            Blocked users lose access to purchasing, selling, uploads, and protected dashboards.
          </p>
        </section>

        {error && (
          <p className="rounded-2xl border border-destructive/30 bg-destructive/10 px-4 py-3.5 text-sm text-destructive">
            {error}
          </p>
        )}
        {notice && (
          <p className="rounded-2xl border border-primary/30 bg-accent px-4 py-3.5 text-sm text-foreground">
            {notice}
          </p>
        )}

        <section className="min-w-0 rounded-3xl border border-border bg-card p-6 shadow-xs sm:p-7">
          {loading ? (
            <p className="py-10 text-center text-sm text-muted-foreground">
              Loading users...
            </p>
          ) : users.length === 0 ? (
            <p className="py-10 text-center text-sm text-muted-foreground">
              No users found.
            </p>
          ) : (
            <div className="w-full overflow-x-auto rounded-2xl border border-border/70">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/40">
                    <TableHead className="px-4 py-3.5">Name</TableHead>
                    <TableHead className="px-4 py-3.5">Email</TableHead>
                    <TableHead className="px-4 py-3.5">Role</TableHead>
                    <TableHead className="px-4 py-3.5">Account Status</TableHead>
                    <TableHead className="px-4 py-3.5">Registered</TableHead>
                    <TableHead className="px-4 py-3.5 text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {users.map((u, i) => {
                    const id = getUserKey(u, i);
                    const role = String(u.role || "buyer").toLowerCase();
                    const isBanned = Boolean(u.banned);
                    const isLastAdmin =
                      role === "admin" && !isBanned && activeAdminCount <= 1;
                    const regDate =
                      u.createdAt || u.registeredAt
                        ? new Date(u.createdAt || u.registeredAt).toLocaleDateString()
                        : "-";

                    return (
                      <TableRow key={id} className="align-middle">
                        <TableCell className="px-4 py-4 font-semibold text-foreground">
                          {u.name || "—"}
                        </TableCell>
                        <TableCell className="px-4 py-4 text-muted-foreground">
                          {u.email}
                        </TableCell>
                        <TableCell className="px-4 py-4">
                          <select
                            disabled={busyId === id}
                            value={role}
                            onChange={(e) => handleRoleChange(u, e.target.value)}
                            className="h-9 rounded-xl border border-border bg-background px-2.5 text-xs font-medium text-foreground"
                          >
                            <option value="buyer">buyer</option>
                            <option value="seller">seller</option>
                            <option value="admin">admin</option>
                          </select>
                        </TableCell>
                        <TableCell className="px-4 py-4">
                          <Badge variant={isBanned ? "destructive" : "default"}>
                            {isBanned ? "Blocked" : "Active"}
                          </Badge>
                        </TableCell>
                        <TableCell className="px-4 py-4 text-xs text-muted-foreground">
                          {regDate}
                        </TableCell>
                        <TableCell className="whitespace-nowrap px-4 py-4 text-right">
                          <div className="inline-flex items-center gap-2">
                            <Button
                              variant="secondary"
                              onClick={() => setSelectedUser(u)}
                              className="h-8 px-2.5 text-xs"
                            >
                              <Eye className="h-3.5 w-3.5" />
                            </Button>
                            <Button
                              variant="secondary"
                              disabled={busyId === id || (!isBanned && isLastAdmin)}
                              onClick={() => toggleBlock(u)}
                              className="h-8 px-3 text-xs"
                            >
                              {isBanned ? "Unblock" : "Block"}
                            </Button>
                          </div>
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

      {selectedUser && (
        <div
          onClick={() => setSelectedUser(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-lg"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-foreground">
                  {selectedUser.name || "User"}
                </h2>
                <p className="text-xs text-muted-foreground">{selectedUser.email}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedUser(null)}
                className="rounded-lg p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-4 space-y-2 rounded-xl border border-border/70 bg-muted/30 p-3.5 font-mono text-xs text-foreground">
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

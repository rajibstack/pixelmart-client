"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Bell, CheckCheck, Download, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

const API_BASE = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000").replace(
  /\/+$/,
  ""
);

export function ProductUpdatesPanel() {
  const [updates, setUpdates] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState("");
  const [error, setError] = useState("");

  const loadUpdates = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`${API_BASE}/api/buyer/product-updates`, {
        credentials: "include",
        cache: "no-store",
      });
      if (!res.ok) {
        setError("Could not load product updates.");
        return;
      }
      const data = await res.json().catch(() => ({}));
      const list = Array.isArray(data?.updates)
        ? data.updates
        : Array.isArray(data?.data)
          ? data.data
          : [];
      setUpdates(list);
      setUnreadCount(Number(data?.unreadCount ?? list.filter((x) => !x.isRead).length));
    } catch {
      setError("Network error while checking updates.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUpdates().catch(() => {});
  }, [loadUpdates]);

  async function markRead(id) {
    setBusyId(id);
    setError("");
    try {
      const res = await fetch(
        `${API_BASE}/api/buyer/product-updates/${encodeURIComponent(id)}/read`,
        { method: "PATCH", credentials: "include" }
      );
      if (!res.ok) {
        setError("Could not mark notification as read.");
        return;
      }
      const payload = await res.json().catch(() => ({}));
      setUpdates((prev) =>
        prev.map((item) =>
          String(item._id || item.id) === String(id)
            ? { ...item, isRead: true, readAt: payload?.notification?.readAt || new Date().toISOString() }
            : item
        )
      );
      if (typeof payload?.unreadCount === "number") {
        setUnreadCount(payload.unreadCount);
      } else {
        await loadUpdates();
      }
    } finally {
      setBusyId("");
    }
  }

  async function markAllRead() {
    setBusyId("all");
    setError("");
    try {
      const res = await fetch(`${API_BASE}/api/buyer/product-updates/read-all`, {
        method: "PATCH",
        credentials: "include",
      });
      if (!res.ok) {
        setError("Could not mark all notifications as read.");
        return;
      }
      const nowIso = new Date().toISOString();
      setUpdates((prev) => prev.map((item) => ({ ...item, isRead: true, readAt: nowIso })));
      setUnreadCount(0);
    } finally {
      setBusyId("");
    }
  }

  return (
    <section className="rounded-2xl border border-border bg-card p-6 shadow-xs">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <Bell className="h-5 w-5 text-primary" />
          <div>
            <h2 className="text-lg font-bold text-foreground">Product Updates</h2>
            <p className="text-xs text-muted-foreground">
              Release notes and latest files for assets you have purchased.
            </p>
          </div>
          <Badge variant={unreadCount > 0 ? "warning" : "secondary"}>
            {unreadCount} unread
          </Badge>
        </div>

        {unreadCount > 0 && (
          <Button
            type="button"
            variant="secondary"
            disabled={busyId === "all"}
            onClick={markAllRead}
            className="h-8 gap-1.5 text-xs"
          >
            <CheckCheck className="h-3.5 w-3.5" />
            Mark all read
          </Button>
        )}
      </div>

      {error && (
        <p className="mb-3 rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive">
          {error}
        </p>
      )}

      {loading ? (
        <p className="py-6 text-center text-sm text-muted-foreground">
          Checking for product updates...
        </p>
      ) : updates.length === 0 ? (
        <p className="rounded-xl border border-dashed border-border bg-muted/30 p-6 text-center text-sm text-muted-foreground">
          No product updates yet.
        </p>
      ) : (
        <ul className="space-y-3">
          {updates.map((item) => {
            const id = String(item._id || item.id);
            const downloadHref = item.fileUrl
              ? item.fileUrl
              : item.productId
                ? `${API_BASE}/api/buyer/downloads/latest?productId=${encodeURIComponent(item.productId)}&raw=1`
                : "";

            return (
              <li
                key={id}
                className={`flex flex-wrap items-start justify-between gap-3 rounded-xl border p-4 ${
                  item.isRead
                    ? "border-border bg-background"
                    : "border-primary/40 bg-accent/40"
                }`}
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Sparkles className="h-4 w-4 text-primary" />
                    <Link
                      href={`/products/${item.productSlug || item.productId}`}
                      className="text-sm font-bold text-foreground hover:text-primary"
                    >
                      {item.productTitle}
                    </Link>
                    <Badge variant="outline">v{item.version}</Badge>
                    {!item.isRead && <Badge variant="success">New</Badge>}
                  </div>
                  <p className="text-xs text-muted-foreground">{item.summary}</p>
                  {item.createdAt && (
                    <p className="font-mono text-[11px] text-muted-foreground">
                      {new Date(item.createdAt).toLocaleDateString()}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  {downloadHref && (
                    <a
                      href={downloadHref}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border bg-background px-3 text-xs font-medium text-foreground hover:bg-muted"
                    >
                      <Download className="h-3.5 w-3.5" />
                      Download
                    </a>
                  )}
                  {!item.isRead && (
                    <Button
                      type="button"
                      variant="secondary"
                      disabled={busyId === id}
                      onClick={() => markRead(id)}
                      className="h-8 text-xs"
                    >
                      Mark read
                    </Button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
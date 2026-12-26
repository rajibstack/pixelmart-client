"use client";

import { useCallback, useEffect, useState } from "react";
import { DashboardPageShell } from "@/components/layout/DashboardPageShell";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { VerifiedSellerBadge } from "@/components/ui/VerifiedSellerBadge";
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

function normalizeVerificationStatus(status) {
  const raw = String(status || "unverified").trim().toLowerCase();
  if (raw === "verified") return "verified";
  if (raw === "pending") return "pending";
  if (raw === "rejected") return "rejected";
  return "unverified";
}

export default function AdminSellersPage() {
  const [apps, setApps] = useState([]);
  const [reasons, setReasons] = useState({});
  const [loadingApps, setLoadingApps] = useState(true);
  const [busyAppId, setBusyAppId] = useState("");

  const [verifications, setVerifications] = useState([]);
  const [verificationFilter, setVerificationFilter] = useState("all");
  const [verificationReasons, setVerificationReasons] = useState({});
  const [loadingVerifications, setLoadingVerifications] = useState(true);
  const [busyVerifyId, setBusyVerifyId] = useState("");

  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  async function loadApps() {
    setLoadingApps(true);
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
      setLoadingApps(false);
    }
  }

  const loadVerifications = useCallback(async (filter = "all") => {
    setLoadingVerifications(true);
    try {
      const query =
        filter && filter !== "all"
          ? `?status=${encodeURIComponent(filter)}`
          : "";
      const res = await fetch(`${API_BASE}/api/seller-verifications/admin${query}`, {
        credentials: "include",
        cache: "no-store",
      });
      if (!res.ok) throw new Error("Failed to load seller verifications.");
      const d = await res.json();
      const rows = extractList(d, "verifications");
      setVerifications(rows);
      setVerificationReasons((prev) => {
        const next = { ...prev };
        for (const row of rows) {
          const id = String(row.sellerId || row._id || "");
          if (id && next[id] === undefined) {
            next[id] = row?.verification?.rejectionReason || "";
          }
        }
        return next;
      });
    } catch (e) {
      setError(e?.message || "Could not fetch seller verifications.");
    } finally {
      setLoadingVerifications(false);
    }
  }, []);

  useEffect(() => {
    loadApps().catch(() => {});
  }, []);

  useEffect(() => {
    loadVerifications(verificationFilter).catch(() => {});
  }, [loadVerifications, verificationFilter]);

  async function decide(id, status) {
    setError("");
    setNotice("");
    const key = String(id);
    const rejectionReason = (reasons[key] || "").trim();

    if (status === "Rejected" && !rejectionReason) {
      setError("Enter a rejection reason before rejecting a seller application.");
      return;
    }

    setBusyAppId(key);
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
      setBusyAppId("");
    }
  }

  async function reviewVerification(sellerId, decision) {
    setError("");
    setNotice("");
    const key = String(sellerId);
    const rejectionReason = (verificationReasons[key] || "").trim();

    if (decision === "reject" && !rejectionReason) {
      setError("Enter a rejection reason before rejecting a verification request.");
      return;
    }

    setBusyVerifyId(key);
    try {
      const res = await fetch(
        `${API_BASE}/api/seller-verifications/admin/${encodeURIComponent(key)}/review`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({
            decision,
            rejectionReason: decision === "reject" ? rejectionReason : "",
          }),
        }
      );
      const d = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(d?.message || "Failed to review verification request.");
      }
      setNotice(
        decision === "approve"
          ? "Seller approved and Verified badge enabled."
          : "Seller verification request rejected."
      );
      await loadVerifications(verificationFilter);
    } catch (e) {
      setError(e?.message || "Verification review failed.");
    } finally {
      setBusyVerifyId("");
    }
  }

  return (
    <DashboardPageShell
      allowedRoles={["admin"]}
      loginNextPath="/dashboard/admin/sellers"
    >
      <div className="min-w-0 space-y-7">
        <section className="rounded-3xl border border-border bg-card p-6 shadow-xs sm:p-7">
          <Badge variant="secondary" className="font-mono text-[11px] uppercase">
            Onboarding &amp; Trust
          </Badge>
          <h1 className="mt-2.5 text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
            Sellers &amp; Verification
          </h1>
          <p className="mt-1.5 max-w-3xl text-sm leading-relaxed text-muted-foreground">
            Approve seller applications to promote users, and review identity/store verification submissions for the Verified badge.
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

        <section className="min-w-0 space-y-5 rounded-3xl border border-border bg-card p-6 shadow-xs sm:p-7">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1">
              <h2 className="text-lg font-bold text-foreground">Seller Verifications</h2>
              <p className="text-xs leading-relaxed text-muted-foreground sm:text-sm">
                Review submitted credentials and grant or revoke Verified seller status.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {["all", "pending", "verified", "rejected"].map((tab) => (
                <Button
                  key={tab}
                  type="button"
                  variant={verificationFilter === tab ? "default" : "secondary"}
                  onClick={() => setVerificationFilter(tab)}
                  className="h-9 px-3.5 text-xs capitalize"
                >
                  {tab}
                </Button>
              ))}
            </div>
          </div>

          {loadingVerifications ? (
            <p className="py-10 text-center text-sm text-muted-foreground">
              Loading verification requests...
            </p>
          ) : verifications.length === 0 ? (
            <p className="py-10 text-center text-sm text-muted-foreground">
              No seller verification records found for this filter.
            </p>
          ) : (
            <div className="w-full overflow-x-auto rounded-2xl border border-border/70">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/40">
                    <TableHead className="px-4 py-3.5">Seller &amp; Store</TableHead>
                    <TableHead className="px-4 py-3.5">Verification Details</TableHead>
                    <TableHead className="px-4 py-3.5">Status</TableHead>
                    <TableHead className="px-4 py-3.5">Rejection Reason</TableHead>
                    <TableHead className="px-4 py-3.5 text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {verifications.map((v, i) => {
                    const sellerId = String(v.sellerId || v._id || i);
                    const status = normalizeVerificationStatus(
                      v.status ?? v.verification?.status
                    );
                    const info = v.verification || {};
                    const hasSubmission = Boolean(
                      info.legalName || info.storeName || info.documentRef
                    );

                    return (
                      <TableRow key={sellerId} className="align-middle">
                        <TableCell className="space-y-1 px-4 py-4">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-semibold text-foreground">
                              {info.storeName || v.name || "—"}
                            </span>
                            <VerifiedSellerBadge
                              verified={Boolean(v.isVerifiedSeller || status === "verified")}
                            />
                          </div>
                          <div className="text-xs text-muted-foreground">
                            {v.email || "—"}
                          </div>
                          {info.legalName && (
                            <div className="text-xs text-muted-foreground">
                              Legal: {info.legalName}
                            </div>
                          )}
                        </TableCell>
                        <TableCell className="max-w-xs px-4 py-4 text-xs">
                          {hasSubmission ? (
                            <div className="space-y-1">
                              {info.documentRef && (
                                <div className="font-mono text-foreground">
                                  Ref: {info.documentRef}
                                </div>
                              )}
                              {info.portfolioUrl && (
                                <a
                                  href={info.portfolioUrl}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="block truncate text-primary underline"
                                >
                                  {info.portfolioUrl}
                                </a>
                              )}
                              {info.notes && (
                                <p className="line-clamp-2 text-muted-foreground">
                                  {info.notes}
                                </p>
                              )}
                            </div>
                          ) : (
                            <span className="text-muted-foreground">No submission yet</span>
                          )}
                        </TableCell>
                        <TableCell className="px-4 py-4">
                          <Badge
                            variant={
                              status === "verified"
                                ? "default"
                                : status === "rejected"
                                  ? "destructive"
                                  : "secondary"
                            }
                            className="capitalize"
                          >
                            {status}
                          </Badge>
                        </TableCell>
                        <TableCell className="w-60 px-4 py-4">
                          <input
                            type="text"
                            value={verificationReasons[sellerId] ?? ""}
                            onChange={(e) =>
                              setVerificationReasons((prev) => ({
                                ...prev,
                                [sellerId]: e.target.value,
                              }))
                            }
                            placeholder="Required if rejecting..."
                            className="h-9 w-full min-w-[190px] rounded-xl border border-border bg-background px-3 text-xs"
                          />
                        </TableCell>
                        <TableCell className="whitespace-nowrap px-4 py-4 text-right">
                          <div className="inline-flex items-center gap-2">
                            <Button
                              disabled={
                                busyVerifyId === sellerId ||
                                !hasSubmission ||
                                status === "verified"
                              }
                              onClick={() => reviewVerification(sellerId, "approve")}
                              className="h-8 px-3 text-xs"
                            >
                              Approve
                            </Button>
                            <Button
                              variant="secondary"
                              disabled={
                                busyVerifyId === sellerId ||
                                !hasSubmission ||
                                status === "rejected"
                              }
                              onClick={() => reviewVerification(sellerId, "reject")}
                              className="h-8 px-3 text-xs text-destructive"
                            >
                              Reject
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

        <section className="min-w-0 space-y-5 rounded-3xl border border-border bg-card p-6 shadow-xs sm:p-7">
          <div className="space-y-1">
            <h2 className="text-lg font-bold text-foreground">Seller Applications</h2>
            <p className="text-xs leading-relaxed text-muted-foreground sm:text-sm">
              Promote approved applicants to seller accounts.
            </p>
          </div>

          {loadingApps ? (
            <p className="py-10 text-center text-sm text-muted-foreground">
              Loading applications...
            </p>
          ) : apps.length === 0 ? (
            <p className="py-10 text-center text-sm text-muted-foreground">
              No seller applications found.
            </p>
          ) : (
            <div className="w-full overflow-x-auto rounded-2xl border border-border/70">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/40">
                    <TableHead className="px-4 py-3.5">Store &amp; Bio</TableHead>
                    <TableHead className="px-4 py-3.5">Category</TableHead>
                    <TableHead className="px-4 py-3.5">Status</TableHead>
                    <TableHead className="px-4 py-3.5">Rejection Reason</TableHead>
                    <TableHead className="px-4 py-3.5 text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {apps.map((a, i) => {
                    const id = String(a._id || a.id || i);
                    const status = normalizeStatus(a.status ?? a.applicationStatus);
                    return (
                      <TableRow key={id} className="align-middle">
                        <TableCell className="space-y-1 px-4 py-4">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-semibold text-foreground">
                              {a.storeName || "—"}
                            </span>
                            <VerifiedSellerBadge
                              verified={Boolean(
                                a.isVerifiedSeller ||
                                  a.sellerVerificationStatus === "verified"
                              )}
                            />
                          </div>
                          <div className="text-xs text-muted-foreground">
                            {a.email || a.payoutEmail || a.userId || "—"}
                          </div>
                          {a.bio && (
                            <p className="max-w-xs text-xs text-muted-foreground">
                              {a.bio}
                            </p>
                          )}
                        </TableCell>
                        <TableCell className="px-4 py-4 text-sm text-foreground">
                          {a.primaryCategory || "—"}
                        </TableCell>
                        <TableCell className="px-4 py-4">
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
                        <TableCell className="w-60 px-4 py-4">
                          <input
                            type="text"
                            value={reasons[id] ?? a.rejectionReason ?? ""}
                            onChange={(e) =>
                              setReasons((prev) => ({ ...prev, [id]: e.target.value }))
                            }
                            placeholder="Required if rejecting..."
                            className="h-9 w-full min-w-[190px] rounded-xl border border-border bg-background px-3 text-xs"
                          />
                        </TableCell>
                        <TableCell className="whitespace-nowrap px-4 py-4 text-right">
                          <div className="inline-flex items-center gap-2">
                            <Button
                              disabled={busyAppId === id || status === "Approved"}
                              onClick={() => decide(id, "Approved")}
                              className="h-8 px-3 text-xs"
                            >
                              Approve
                            </Button>
                            <Button
                              variant="secondary"
                              disabled={busyAppId === id || status === "Rejected"}
                              onClick={() => decide(id, "Rejected")}
                              className="h-8 px-3 text-xs text-destructive"
                            >
                              Reject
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
    </DashboardPageShell>
  );
}
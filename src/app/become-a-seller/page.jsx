"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Store,
  CheckCircle2,
  AlertCircle,
  Clock,
  XCircle,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { authClient } from "@/lib/auth-client";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const categories = [
  "UI Kits",
  "Templates",
  "Source Code",
  "Graphics",
  "Icons",
  "E-Books",
];

function normalizeStatus(status) {
  const value = String(status || "").toLowerCase();
  if (value === "approved") return "Approved";
  if (value === "rejected") return "Rejected";
  return "Pending";
}

export default function BecomeASellerPage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [checkingSession, setCheckingSession] = useState(true);

  const [storeName, setStoreName] = useState("");
  const [storeDescription, setStoreDescription] = useState("");
  const [primaryCategory, setPrimaryCategory] = useState("UI Kits");
  const [portfolioUrl, setPortfolioUrl] = useState("");
  const [payoutEmail, setPayoutEmail] = useState("");

  const [application, setApplication] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    let active = true;

    async function init() {
      try {
        const session = await authClient.getSession();
        if (!active) return;
        const currentUser = session?.data?.user || null;

        if (!currentUser) {
          router.replace("/login?next=/become-a-seller");
          return;
        }

        setUser(currentUser);
        setPayoutEmail(currentUser.email || "");

        const res = await fetch(`${API_BASE}/api/seller-applications/me`, {
          credentials: "include",
          cache: "no-store",
        });
        if (res.ok && active) {
          const data = await res.json();
          const appData = data?.application || data?.data || null;
          if (appData) {
            setApplication(appData);
            setStoreName(appData.storeName || "");
            setStoreDescription(appData.storeDescription || "");
            setPrimaryCategory(appData.primaryCategory || "UI Kits");
            setPortfolioUrl(appData.portfolioUrl || "");
            setPayoutEmail(appData.payoutEmail || currentUser.email || "");
          }
        }
      } catch {
      } finally {
        if (active) setCheckingSession(false);
      }
    }

    init();
    return () => {
      active = false;
    };
  }, [router]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!storeName.trim() || !storeDescription.trim() || !payoutEmail.trim()) {
      setError("Store name, store description, and payout email are required.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(`${API_BASE}/api/seller-applications`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          storeName: storeName.trim(),
          storeDescription: storeDescription.trim(),
          primaryCategory,
          portfolioUrl: portfolioUrl.trim() || undefined,
          payoutEmail: payoutEmail.trim(),
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data?.message || "Could not submit seller application.");
        return;
      }

      const savedApp = data?.application ||
        data?.data || {
          storeName: storeName.trim(),
          storeDescription: storeDescription.trim(),
          primaryCategory,
          portfolioUrl: portfolioUrl.trim(),
          payoutEmail: payoutEmail.trim(),
          status: "Pending",
        };

      setApplication(savedApp);
      setSuccess("Seller application submitted. Admin review is now Pending.");
    } catch {
      setError("Network error while submitting seller application.");
    } finally {
      setSubmitting(false);
    }
  }

  function renderStatusBadge(status) {
    const normalized = normalizeStatus(status);
    if (normalized === "Approved") {
      return (
        <Badge className="gap-1.5">
          <CheckCircle2 className="h-3.5 w-3.5" />
          Approved
        </Badge>
      );
    }
    if (normalized === "Rejected") {
      return (
        <Badge variant="destructive" className="gap-1.5">
          <XCircle className="h-3.5 w-3.5" />
          Rejected
        </Badge>
      );
    }
    return (
      <Badge variant="secondary" className="gap-1.5">
        <Clock className="h-3.5 w-3.5" />
        Pending
      </Badge>
    );
  }

  if (checkingSession) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background text-sm text-muted-foreground">
        Checking account status...
      </div>
    );
  }

  const normalizedStatus = application?.status
    ? normalizeStatus(application.status)
    : null;
  const isSeller = user?.role === "seller" || normalizedStatus === "Approved";

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <Navbar />

      <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-8 px-4 py-12 sm:px-6 lg:px-8">
        <section className="rounded-3xl border border-border bg-card p-6 shadow-xs sm:p-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-2 rounded-full border border-border bg-muted/60 px-3 py-1 font-mono text-[11px] font-medium text-muted-foreground">
                <Store className="h-3.5 w-3.5 text-primary" />
                <span>Creator Onboarding</span>
              </div>
              <h1 className="text-3xl font-extrabold tracking-tight text-foreground">
                Become a{" "}
                <span className="bg-[image:var(--brand-gradient)] bg-clip-text text-transparent">
                  PixelMart Seller
                </span>
              </h1>
              <p className="text-sm text-muted-foreground">
                Submit your storefront details for Admin review. Once approved, your
                role upgrades automatically to Seller.
              </p>
            </div>

            {normalizedStatus && renderStatusBadge(normalizedStatus)}
          </div>

          {isSeller && (
            <div className="mt-6 flex flex-col justify-between gap-3 rounded-2xl border border-primary/30 bg-accent p-4 sm:flex-row sm:items-center">
              <div className="flex items-center gap-2.5 text-sm font-medium text-foreground">
                <ShieldCheck className="h-5 w-5 text-primary" />
                <span>Your Seller account is active. You can now manage listings.</span>
              </div>
              <Link href="/dashboard/seller">
                <Button className="h-9 px-4 text-xs">
                  Go to Seller Dashboard
                  <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </Link>
            </div>
          )}

          {normalizedStatus === "Rejected" && application?.rejectionReason && (
            <div className="mt-6 rounded-2xl border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">
              <p className="font-semibold">Application Rejection Reason</p>
              <p className="mt-1">{application.rejectionReason}</p>
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="mt-6 flex items-start gap-2.5 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div
              role="status"
              className="mt-6 flex items-start gap-2.5 rounded-xl border border-primary/30 bg-accent px-4 py-3 text-sm text-foreground"
            >
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
              <span>{success}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-5">
            <div className="grid gap-5 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label
                  htmlFor="store-name"
                  className="block text-sm font-medium text-foreground"
                >
                  Store Name
                </label>
                <Input
                  id="store-name"
                  type="text"
                  required
                  value={storeName}
                  onChange={(e) => setStoreName(e.target.value)}
                  placeholder="Studio Nova"
                  className="h-10"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="primary-category"
                  className="block text-sm font-medium text-foreground"
                >
                  Primary Asset Category
                </label>
                <select
                  id="primary-category"
                  value={primaryCategory}
                  onChange={(e) => setPrimaryCategory(e.target.value)}
                  className="h-10 w-full rounded-[var(--radius)] border border-border bg-background px-3 text-sm text-foreground"
                >
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="store-description"
                className="block text-sm font-medium text-foreground"
              >
                Store Description
              </label>
              <textarea
                id="store-description"
                rows={4}
                required
                value={storeDescription}
                onChange={(e) => setStoreDescription(e.target.value)}
                placeholder="Describe the templates, UI kits, or source code packages you plan to publish."
                className="w-full rounded-[var(--radius)] border border-border bg-background p-3 text-sm text-foreground focus:border-primary focus:outline-none"
              />
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label
                  htmlFor="portfolio-url"
                  className="block text-sm font-medium text-foreground"
                >
                  Portfolio / GitHub URL (Optional)
                </label>
                <Input
                  id="portfolio-url"
                  type="url"
                  value={portfolioUrl}
                  onChange={(e) => setPortfolioUrl(e.target.value)}
                  placeholder="https://github.com/rajibstack"
                  className="h-10"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="payout-email"
                  className="block text-sm font-medium text-foreground"
                >
                  Payout / Contact Email
                </label>
                <Input
                  id="payout-email"
                  type="email"
                  required
                  value={payoutEmail}
                  onChange={(e) => setPayoutEmail(e.target.value)}
                  placeholder="payout@example.com"
                  className="h-10"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-5">
              <p className="text-xs text-muted-foreground">
                Platform commission is 10% on verified sales; sellers receive 90%.
              </p>
              <Button
                type="submit"
                disabled={submitting || normalizedStatus === "Pending"}
                className="h-11 px-6"
              >
                {normalizedStatus === "Pending"
                  ? "Application Pending Review"
                  : submitting
                    ? "Submitting..."
                    : "Submit Seller Application"}
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </form>
        </section>
      </main>

      <Footer />
    </div>
  );
}
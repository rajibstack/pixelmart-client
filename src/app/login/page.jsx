"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Mail,
  Lock,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { Logo } from "@/components/layout/Logo";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { authClient } from "@/lib/auth-client";

const highlights = [
  "Instant license keys & downloads",
  "Saved wishlist & persistent cart",
  "Buyer & creator workflows",
];

const DEMO_ACCOUNTS = [
  {
    id: "admin",
    name: "Admin PixelMart",
    role: "admin",
    badge: "Admin",
    email: "admin2@pixelmart.dev",
    password: "DemoPassword123!",
    redirectTo: "/dashboard/admin",
    note: "Moderation, users, payouts",
  },
  {
    id: "seller",
    name: "Nadia Seller",
    role: "seller",
    badge: "Seller",
    email: "seller@pixelmart.dev",
    password: "DemoPassword123!",
    redirectTo: "/dashboard/seller",
    note: "Publish assets, coupons, sales",
  },
  {
    id: "buyer",
    name: "Arif Buyer",
    role: "buyer",
    badge: "Buyer",
    email: "buyer@pixelmart.dev",
    password: "DemoPassword123!",
    redirectTo: "/dashboard/buyer",
    note: "Catalog, wishlist, orders",
  },
];

function getRoleDashboard(role) {
  const normalized = String(role || "buyer").toLowerCase();
  if (normalized === "admin") return "/dashboard/admin";
  if (normalized === "seller") return "/dashboard/seller";
  return "/dashboard/buyer";
}

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next") || "";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);
  const [activeDemoId, setActiveDemoId] = useState("");
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState("");

  async function signInWithCredentials(
    targetEmail,
    targetPassword,
    demoAccount = null,
  ) {
    setError("");

    const normalizedEmail = String(targetEmail || "")
      .trim()
      .toLowerCase();
    if (!normalizedEmail || !targetPassword) {
      setError("Please enter both your email and password.");
      return;
    }

    setLoading(true);
    setActiveDemoId(demoAccount?.id || "");

    try {
      const res = await authClient.signIn.email({
        email: normalizedEmail,
        password: targetPassword,
        rememberMe,
      });

      if (res?.error) {
        setError(res.error.message || "Invalid email or password.");
        return;
      }

      const session = await authClient.getSession().catch(() => null);
      const user = session?.data?.user || res?.data?.user || null;

      const target =
        nextPath && nextPath.startsWith("/")
          ? nextPath
          : demoAccount?.redirectTo ||
            (user?.role ? getRoleDashboard(user.role) : "/dashboard");

      router.replace(target);
      router.refresh();
    } catch (err) {
      setError(err?.message || "Sign in failed. Please try again.");
    } finally {
      setLoading(false);
      setActiveDemoId("");
    }
  }

  async function handleLogin(e) {
    e.preventDefault();
    await signInWithCredentials(email, password);
  }

  async function handleDemoQuickSignIn(account) {
    setEmail(account.email);
    setPassword(account.password);
    await signInWithCredentials(account.email, account.password, account);
  }

  async function handleGoogleSignIn() {
    setError("");
    setGoogleLoading(true);
    try {
      const callbackTarget =
        nextPath && nextPath.startsWith("/") ? nextPath : "/dashboard";
      const res = await authClient.signIn.social({
        provider: "google",
        callbackURL: `${window.location.origin}${callbackTarget}`,
      });
      if (res?.error) {
        setError(res.error.message || "Google sign-in failed.");
      }
    } catch (err) {
      setError(err?.message || "Could not start Google sign-in.");
    } finally {
      setGoogleLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col overflow-x-clip bg-muted/30 text-foreground">
      <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Logo />
          <div className="flex items-center gap-3 text-sm">
            <span className="hidden text-muted-foreground sm:inline">
              New to PixelMart?
            </span>
            <Link href="/register">
              <Button variant="secondary" className="h-9 px-4">
                Create account
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-6xl flex-1 items-center px-4 py-10 sm:px-6">
        <div className="grid w-full gap-6 lg:grid-cols-12 lg:items-start">
          {/* Left: Login Form */}
          <section className="w-full overflow-hidden rounded-3xl border border-border bg-card shadow-sm lg:col-span-7">
            <div className="p-6 sm:p-8">
              <div className="mb-6 flex flex-col items-start gap-2.5">
                <div className="inline-flex items-center gap-2 rounded-full border border-border bg-muted/60 px-3 py-1 font-mono text-[11px] font-medium text-muted-foreground">
                  <ShieldCheck className="h-3.5 w-3.5 text-primary" />
                  <span>Better Auth + Stripe Ready</span>
                </div>
                <h1 className="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
                  Welcome back to{" "}
                  <span className="bg-[image:var(--brand-gradient)] bg-clip-text text-transparent">
                    PixelMart
                  </span>
                </h1>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  Sign in to access your purchased assets, saved wishlist, and
                  creator dashboard.
                </p>
              </div>

              {error && (
                <div
                  role="alert"
                  className="mb-5 flex items-start gap-2.5 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <form onSubmit={handleLogin} className="space-y-4">
                <div className="space-y-1.5">
                  <label
                    htmlFor="login-email"
                    className="block text-sm font-medium text-foreground"
                  >
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      id="login-email"
                      type="email"
                      autoComplete="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="h-10 pl-9"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="login-password"
                    className="block text-sm font-medium text-foreground"
                  >
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      id="login-password"
                      type="password"
                      autoComplete="current-password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                      className="h-10 pl-9"
                    />
                  </div>
                </div>

                <label className="flex cursor-pointer items-center gap-2.5 pt-1 text-xs text-muted-foreground">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="h-4 w-4 rounded border-input accent-[var(--brand-primary)]"
                  />
                  <span>Keep me signed in on this device</span>
                </label>

                <Button
                  type="submit"
                  disabled={loading || googleLoading}
                  className="h-11 w-full"
                >
                  {loading && !activeDemoId ? "Signing in..." : "Sign in"}
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </form>

              <div className="my-5 flex items-center gap-3">
                <div className="h-px flex-1 bg-border" />
                <span className="font-mono text-[11px] uppercase text-muted-foreground">
                  or
                </span>
                <div className="h-px flex-1 bg-border" />
              </div>

              <button
                type="button"
                disabled={loading || googleLoading}
                onClick={handleGoogleSignIn}
                className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-3 rounded-[var(--radius)] border border-[#dadce0] bg-white px-4 text-sm font-medium text-[#1f1f1f] shadow-xs transition hover:border-[#d2e3fc] hover:bg-[#f8faff] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                  className="shrink-0"
                >
                  <path
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    fill="#4285F4"
                  />
                  <path
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    fill="#34A853"
                  />
                  <path
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                    fill="#FBBC05"
                  />
                  <path
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                    fill="#EA4335"
                  />
                </svg>
                <span>
                  {googleLoading
                    ? "Connecting to Google..."
                    : "Continue with Google"}
                </span>
              </button>

              <p className="mt-6 text-center text-sm text-muted-foreground">
                Don&apos;t have an account?{" "}
                <Link
                  href="/register"
                  className="font-semibold text-primary hover:underline"
                >
                  Create one now
                </Link>
              </p>
            </div>

            <div className="border-t border-border bg-muted/40 px-6 py-4 sm:px-8">
              <ul className="grid gap-2.5 text-xs text-muted-foreground sm:grid-cols-3">
                {highlights.map((text) => (
                  <li key={text} className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-primary" />
                    <span>{text}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          {/* Right: Demo Accounts */}
          <aside className="rounded-3xl border border-border bg-card p-6 shadow-sm sm:p-7 lg:col-span-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-mono text-[11px] font-semibold uppercase text-primary">
                  Quick Access
                </p>
                <h2 className="mt-1 text-xl font-extrabold tracking-tight text-foreground">
                  Demo accounts
                </h2>
              </div>
              <Badge variant="secondary" className="gap-1 text-[11px]">
                <ShieldCheck className="h-3.5 w-3.5 text-primary" />
                Role Test
              </Badge>
            </div>

            <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
              Click a role button to auto-fill and sign in directly to test
              Admin, Seller, and Buyer dashboards.
            </p>

            <div className="mt-4 space-y-3">
              {DEMO_ACCOUNTS.map((acc) => {
                const isBusy = loading && activeDemoId === acc.id;
                return (
                  <div
                    key={acc.id}
                    className="rounded-2xl border border-border bg-background p-4 transition hover:border-primary/50"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-foreground">
                          {acc.name}
                        </p>
                        <p className="truncate font-mono text-[11px] text-muted-foreground">
                          {acc.email}
                        </p>
                      </div>
                      <Badge
                        variant="secondary"
                        className="shrink-0 text-[11px]"
                      >
                        {acc.badge}
                      </Badge>
                    </div>

                    <p className="mt-2 text-xs text-muted-foreground">
                      {acc.note}
                    </p>

                    <div className="mt-3">
                      <Button
                        type="button"
                        disabled={loading || googleLoading}
                        onClick={() => handleDemoQuickSignIn(acc)}
                        className="h-9 w-full gap-1.5 px-3.5 text-xs"
                      >
                        <Sparkles className="h-3.5 w-3.5" />
                        {isBusy ? "Signing in..." : `Sign in as ${acc.badge}`}
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-muted/30 text-sm text-muted-foreground">
          Loading sign in...
        </div>
      }
    >
      <LoginContent />
    </Suspense>
  );
}

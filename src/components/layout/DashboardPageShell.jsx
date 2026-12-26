"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ChevronLeft, ChevronRight, LogOut, Menu, X } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { DashboardFooter } from "@/components/layout/DashboardFooter";
import { authClient } from "@/lib/auth-client";
import { getDashboardNavItems } from "@/lib/dashboard-nav";

const SIDEBAR_STORAGE_KEY = "pixelmart_sidebar_collapsed";
const NAVBAR_HEIGHT_PX = 72; // Navbar-এর আসল উচ্চতা অনুযায়ী প্রয়োজনে 64/72/80 করুন

const ROLE_REDIRECTS = {
  admin: "/dashboard/admin",
  seller: "/dashboard/seller",
  buyer: "/become-a-seller",
};

function getInitials(name = "") {
  return (
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() || "")
      .join("") || "U"
  );
}

function readStoredSidebarCollapsed() {
  if (typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(SIDEBAR_STORAGE_KEY) === "true";
  } catch {
    return false;
  }
}

export function DashboardPageShell({
  allowedRoles,
  loginNextPath,
  loadingText = "Loading dashboard...",
  children,
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [checking, setChecking] = useState(true);
  const [user, setUser] = useState(null);
  const [collapsed, setCollapsed] = useState(() => readStoredSidebarCollapsed());
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [imgError, setImgError] = useState(false);

  const normalizedRoles = useMemo(() => {
    if (!Array.isArray(allowedRoles)) return null;
    return allowedRoles.map((r) => String(r).toLowerCase());
  }, [allowedRoles]);

  useEffect(() => {
    setImgError(false);
  }, [user?.image]);

  useEffect(() => {
    setMobileDrawerOpen(false);
  }, [pathname]);

  useEffect(() => {
    setCollapsed(readStoredSidebarCollapsed());
  }, [pathname]);

  function handleToggleSidebar() {
    setCollapsed((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(SIDEBAR_STORAGE_KEY, String(next));
      } catch {}
      return next;
    });
  }

  useEffect(() => {
    let active = true;

    async function verify() {
      try {
        const session = await authClient.getSession();
        if (!active) return;

        const currentUser = session?.data?.user || null;
        if (!currentUser) {
          const nextTarget = loginNextPath || "/dashboard";
          router.replace(`/login?next=${encodeURIComponent(nextTarget)}`);
          return;
        }

        const role = String(currentUser.role || "buyer").toLowerCase();
        if (normalizedRoles && !normalizedRoles.includes(role)) {
          router.replace(ROLE_REDIRECTS[role] || "/dashboard/buyer");
          return;
        }

        setUser(currentUser);
      } catch {
        if (!active) return;
        const nextTarget = loginNextPath || "/dashboard";
        router.replace(`/login?next=${encodeURIComponent(nextTarget)}`);
      } finally {
        if (active) setChecking(false);
      }
    }

    verify();
    return () => {
      active = false;
    };
  }, [router, normalizedRoles, loginNextPath]);

  async function handleSignOut() {
    await authClient.signOut();
    router.replace("/login");
  }

  if (checking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-muted/30 text-sm text-muted-foreground">
        {loadingText}
      </div>
    );
  }

  const navItems = getDashboardNavItems(user?.role);
  const avatarSrc = !imgError && user?.image ? user.image : "";
  const initials = getInitials(user?.name || user?.email);
  const desktopSidebarWidthClass = collapsed ? "lg:w-20" : "lg:w-64";
  const desktopMainOffsetClass = collapsed ? "lg:pl-20" : "lg:pl-64";

  const sidebarContent = (isCollapsed = false) => (
    <div className="flex h-full min-h-0 flex-col justify-between gap-4">
      <div className="min-h-0 flex-1 space-y-4 overflow-y-auto pr-0.5">
        <div
          className={`flex items-center rounded-2xl border border-border bg-muted/30 transition-all ${
            isCollapsed ? "justify-center p-2" : "gap-3 p-3"
          }`}
        >
          {avatarSrc ? (
            <img
              src={avatarSrc}
              alt={user?.name || "User"}
              onError={() => setImgError(true)}
              className="h-10 w-10 shrink-0 rounded-full object-cover"
            />
          ) : (
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary">
              {initials}
            </div>
          )}

          {!isCollapsed && (
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-foreground">
                {user?.name || "User"}
              </p>
              <p className="truncate text-xs text-muted-foreground">
                {user?.email || ""}
              </p>
              <span className="mt-1 inline-block rounded-md bg-primary/10 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-primary">
                {user?.role || "buyer"}
              </span>
            </div>
          )}
        </div>

        <nav className="space-y-1" aria-label="Dashboard sidebar">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive =
              pathname === item.href ||
              (item.href !== "/dashboard/admin" &&
                item.href !== "/dashboard/seller" &&
                item.href !== "/dashboard/buyer" &&
                pathname?.startsWith(`${item.href}/`));

            return (
              <Link
                key={item.href}
                href={item.href}
                title={isCollapsed ? item.label : undefined}
                onClick={() => setMobileDrawerOpen(false)}
                className={`flex items-center rounded-xl py-2.5 text-sm font-medium transition ${
                  isCollapsed ? "justify-center px-0" : "gap-3 px-3"
                } ${
                  isActive
                    ? "bg-primary/10 font-semibold text-primary"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {!isCollapsed && <span className="truncate">{item.label}</span>}
              </Link>
            );
          })}
        </nav>
      </div>

      <button
        type="button"
        onClick={handleSignOut}
        title={isCollapsed ? "Sign out" : undefined}
        style={{ color: "#dc2626" }}
        className={`flex w-full shrink-0 cursor-pointer items-center rounded-xl border-t border-border pt-3 pb-1 text-sm font-medium !text-red-600 transition hover:!bg-red-50 ${
          isCollapsed ? "justify-center px-0" : "gap-3 px-3"
        }`}
      >
        <LogOut className="h-4 w-4 shrink-0 !text-red-600" />
        {!isCollapsed && <span>Sign out</span>}
      </button>
    </div>
  );

  return (
    <div className="flex min-h-screen flex-col bg-muted/30 text-foreground">
      <header className="fixed top-0 right-0 left-0 z-40 border-b border-border bg-card">
        <Navbar user={user} variant="dashboard" />
      </header>

      <div
        className="relative flex min-w-0 flex-1"
        style={{ paddingTop: `${NAVBAR_HEIGHT_PX}px` }}
      >
        <aside
          style={{ top: `${NAVBAR_HEIGHT_PX}px` }}
          className={`fixed bottom-0 left-0 z-30 hidden flex-col border-r border-border bg-card transition-all duration-200 lg:flex ${desktopSidebarWidthClass} ${
            collapsed ? "p-3" : "p-4"
          }`}
        >
          <button
            type="button"
            onClick={handleToggleSidebar}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className="absolute top-5 -right-3 z-20 flex h-6 w-6 cursor-pointer items-center justify-center rounded-full border border-border bg-card text-muted-foreground shadow-sm transition hover:border-primary/40 hover:text-foreground"
          >
            {collapsed ? (
              <ChevronRight className="h-3.5 w-3.5" />
            ) : (
              <ChevronLeft className="h-3.5 w-3.5" />
            )}
          </button>

          {sidebarContent(collapsed)}
        </aside>

        {mobileDrawerOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <div
              className="fixed inset-0 bg-black/40"
              onClick={() => setMobileDrawerOpen(false)}
            />
            <aside className="relative z-10 flex h-full w-72 flex-col border-r border-border bg-card p-4 shadow-xl">
              <div className="mb-3 flex shrink-0 items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Menu
                </span>
                <button
                  type="button"
                  onClick={() => setMobileDrawerOpen(false)}
                  aria-label="Close sidebar"
                  className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="min-h-0 flex-1">{sidebarContent(false)}</div>
            </aside>
          </div>
        )}

        <div
          className={`flex min-w-0 flex-1 flex-col overflow-x-hidden transition-[padding] duration-200 ${desktopMainOffsetClass}`}
        >
          <main className="mx-auto flex w-full max-w-7xl min-w-0 flex-1 flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8">
            <div className="flex lg:hidden">
              <button
                type="button"
                onClick={() => setMobileDrawerOpen(true)}
                className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-3.5 py-2 text-xs font-semibold text-foreground shadow-xs"
              >
                <Menu className="h-4 w-4" />
                Dashboard Menu
              </button>
            </div>

            <div className="min-w-0 flex-1">
              {typeof children === "function" ? children(user) : children}
            </div>
          </main>

          <div className="min-w-0">
            <DashboardFooter role={user?.role} />
          </div>
        </div>
      </div>
    </div>
  );
}
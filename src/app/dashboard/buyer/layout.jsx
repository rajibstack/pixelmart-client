"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  ShoppingBag,
  MessageSquareQuote,
  Heart,
  UserCog,
  Menu,
  X,
  ArrowUpRight,
  ShieldCheck,
} from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { authClient } from "@/lib/auth-client";

const navItems = [
  { href: "/dashboard/buyer", label: "Overview", icon: LayoutDashboard },
  { href: "/dashboard/buyer/purchases", label: "My Purchases", icon: ShoppingBag },
  { href: "/dashboard/buyer/reviews", label: "My Reviews", icon: MessageSquareQuote },
  { href: "/dashboard/buyer/wishlist", label: "Wishlist", icon: Heart },
  { href: "/dashboard/buyer/profile", label: "Profile", icon: UserCog },
];

export default function BuyerDashboardLayout({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    let active = true;
    async function loadSession() {
      try {
        const session = await authClient.getSession();
        const current = session?.data?.user || null;
        if (!active) return;
        if (!current) {
          router.replace(`/login?next=${encodeURIComponent(pathname || "/dashboard/buyer")}`);
          return;
        }
        setUser(current);
      } catch {
        if (active) router.replace("/login?next=/dashboard/buyer");
      } finally {
        if (active) setChecking(false);
      }
    }
    loadSession();
    return () => {
      active = false;
    };
  }, [pathname, router]);

  const currentPage =
    navItems.find((item) => item.href === pathname)?.label || "Buyer Dashboard";

  if (checking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background text-sm text-muted-foreground">
        Loading Buyer Dashboard...
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <Navbar user={user} />

      <div className="mx-auto flex w-full max-w-7xl flex-1 gap-6 px-4 py-8 sm:px-6 lg:px-8">
        <aside className="hidden w-64 shrink-0 lg:block">
          <div className="sticky top-24 space-y-5 rounded-2xl border border-border bg-card p-5 shadow-xs">
            <div className="flex items-center gap-3 border-b border-border pb-4">
              {user?.image ? (
                <img
                  src={user.image}
                  alt={user.name || "Buyer"}
                  className="h-11 w-11 rounded-full border border-border object-cover"
                />
              ) : (
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">
                  {(user?.name || "B").slice(0, 1).toUpperCase()}
                </div>
              )}
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-foreground">
                  {user?.name || "Buyer"}
                </p>
                <p className="truncate text-xs text-muted-foreground">
                  {user?.email || ""}
                </p>
              </div>
            </div>

            <nav className="space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                      isActive
                        ? "bg-primary text-primary-foreground shadow-xs"
                        : "text-muted-foreground hover:bg-muted hover:text-foreground"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>

            <div className="rounded-xl border border-border bg-muted/40 p-3.5 text-xs text-muted-foreground">
              <div className="flex items-center gap-1.5 font-semibold text-foreground">
                <ShieldCheck className="h-4 w-4 text-primary" />
                <span>Verified Buyer Access</span>
              </div>
              <Link
                href="/catalog"
                className="mt-2 inline-flex items-center gap-1 text-primary hover:underline"
              >
                Browse Catalog
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </aside>

        <div className="min-w-0 flex-1 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border bg-card px-5 py-4 shadow-xs">
            <div>
              <p className="font-mono text-xs text-muted-foreground">
                Dashboard / Buyer
              </p>
              <h1 className="text-2xl font-extrabold tracking-tight text-foreground">
                {currentPage}
              </h1>
            </div>

            <button
              type="button"
              onClick={() => setSidebarOpen((prev) => !prev)}
              className="inline-flex items-center gap-2 rounded-xl border border-border bg-background px-3.5 py-2 text-sm font-medium lg:hidden"
            >
              {sidebarOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
              Menu
            </button>
          </div>

          {sidebarOpen && (
            <nav className="grid grid-cols-2 gap-2 rounded-2xl border border-border bg-card p-3 lg:hidden">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setSidebarOpen(false)}
                    className={`flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium ${
                      isActive
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted/50 text-foreground"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>
          )}

          {children}
        </div>
      </div>

      <Footer />
    </div>
  );
}
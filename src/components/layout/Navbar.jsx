"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Search,
  ShoppingCart,
  Heart,
  LayoutDashboard,
  Menu,
  X,
  LogOut,
  User,
} from "lucide-react";
import { Logo } from "@/components/layout/Logo";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/Dropdown-menu";
import { authClient } from "@/lib/auth-client";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const navLinks = [
  { href: "/catalog", label: "Catalog" },
  { href: "/categories", label: "Categories" },
  { href: "/sell", label: "Sell" },
];

export function Navbar({
  user = null,
  cartCount = 0,
  wishlistCount = 0,
  onSearch,
  onSignOut,
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [sessionUser, setSessionUser] = useState(user);
  const [liveCartCount, setLiveCartCount] = useState(cartCount);

  useEffect(() => {
    setSessionUser(user);
  }, [user]);

  useEffect(() => {
    setLiveCartCount(cartCount);
  }, [cartCount]);

  useEffect(() => {
    let active = true;

    async function syncSessionAndCart() {
      let resolvedUser = user;
      try {
        const res = await authClient.getSession();
        if (!active) return;
        const current = res?.data?.user || null;
        if (current) {
          resolvedUser = current;
          setSessionUser(current);
        } else if (!user) {
          setSessionUser(null);
        }
      } catch {
        if (active && !user) {
          setSessionUser(null);
        }
      }

      if (!resolvedUser) {
        if (active && !cartCount) setLiveCartCount(0);
        return;
      }

      try {
        const cartRes = await fetch(`${API_BASE}/api/cart`, {
          credentials: "include",
          cache: "no-store",
        });
        if (!active || !cartRes.ok) return;
        const cartData = await cartRes.json();
        const items = cartData?.data?.items ?? cartData?.items ?? [];
        if (Array.isArray(items)) {
          setLiveCartCount(items.length);
        }
      } catch {
      }
    }

    syncSessionAndCart();

    function handleCartUpdated(event) {
      const nextCount = event?.detail?.count;
      if (typeof nextCount === "number") {
        setLiveCartCount(nextCount);
      } else {
        syncSessionAndCart();
      }
    }

    window.addEventListener("pixelmart:cart-updated", handleCartUpdated);
    return () => {
      active = false;
      window.removeEventListener("pixelmart:cart-updated", handleCartUpdated);
    };
  }, [pathname, user, cartCount]);

  function handleSubmit(e) {
    e.preventDefault();
    if (onSearch) {
      onSearch(query.trim());
    }
  }

  async function handleSignOut() {
    if (onSignOut) {
      await onSignOut();
      return;
    }
    try {
      await authClient.signOut();
    } finally {
      setSessionUser(null);
      setLiveCartCount(0);
      router.replace("/login");
      router.refresh();
    }
  }

  const activeUser = sessionUser || user;

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border bg-background/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-7">
          <Logo />
          <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
            {navLinks.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                    active
                      ? "bg-accent text-foreground"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <form
          onSubmit={handleSubmit}
          className="relative hidden max-w-sm flex-1 lg:block"
        >
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search UI kits, templates, code..."
            className="h-9 pl-9"
          />
        </form>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <Link
            href="/wishlist"
            aria-label="Wishlist"
            className="relative inline-flex h-9 w-9 items-center justify-center rounded-lg border border-transparent text-muted-foreground transition-colors hover:border-border hover:bg-muted hover:text-foreground"
          >
            <Heart className="h-4 w-4" />
            {wishlistCount > 0 && (
              <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 font-mono text-[10px] font-bold text-primary-foreground">
                {wishlistCount}
              </span>
            )}
          </Link>

          <Link
            href="/cart"
            aria-label="Cart"
            className="relative inline-flex h-9 w-9 items-center justify-center rounded-lg border border-transparent text-muted-foreground transition-colors hover:border-border hover:bg-muted hover:text-foreground"
          >
            <ShoppingCart className="h-4 w-4" />
            {liveCartCount > 0 && (
              <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[image:var(--brand-gradient)] px-1 font-mono text-[10px] font-bold text-white">
                {liveCartCount}
              </span>
            )}
          </Link>

          {activeUser ? (
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <button
                    type="button"
                    className="inline-flex h-9 items-center gap-2 rounded-lg border border-border bg-card px-2.5 text-sm font-medium text-foreground transition-colors hover:bg-muted"
                  />
                }
              >
                <User className="h-4 w-4 text-primary" />
                <span className="hidden max-w-28 truncate sm:inline">
                  {activeUser.name || activeUser.email}
                </span>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel className="font-mono text-[11px]">
                  {activeUser.role || "buyer"}
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  render={
                    <Link href="/dashboard" className="flex items-center gap-2" />
                  }
                >
                  <LayoutDashboard className="h-4 w-4" />
                  Dashboard
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem variant="destructive" onClick={handleSignOut}>
                  <LogOut className="h-4 w-4" />
                  Sign out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <div className="hidden items-center gap-2 sm:flex">
              <Link href="/login">
                <Button variant="ghost" className="h-9 px-3">
                  Sign in
                </Button>
              </Link>
              <Link href="/register">
                <Button className="h-9 px-3.5">Get started</Button>
              </Link>
            </div>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle Menu"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border text-foreground md:hidden"
          >
            {mobileOpen ? (
              <X className="h-4 w-4" />
            ) : (
              <Menu className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="space-y-3 border-t border-border bg-background px-4 py-4 md:hidden">
          <form onSubmit={handleSubmit} className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search digital assets..."
              className="h-9 pl-9"
            />
          </form>

          <div className="flex flex-col gap-1">
            {navLinks.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2 text-sm font-medium text-foreground hover:bg-muted"
              >
                {item.label}
              </Link>
            ))}
          </div>

          {!activeUser && (
            <div className="flex gap-2 pt-1">
              <Link
                href="/login"
                className="flex-1"
                onClick={() => setMobileOpen(false)}
              >
                <Button variant="secondary" className="w-full">
                  Sign in
                </Button>
              </Link>
              <Link
                href="/register"
                className="flex-1"
                onClick={() => setMobileOpen(false)}
              >
                <Button className="w-full">Get started</Button>
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
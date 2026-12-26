"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Search,
  ShoppingCart,
  Heart,
  GitCompareArrows,
  ChevronDown,
  Menu,
  X,
  LogOut,
  Sun,
  Moon,
} from "lucide-react";
import { Logo } from "@/components/layout/Logo";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { useTheme } from "@/components/providers/ThemeProvider";
import { authClient } from "@/lib/auth-client";
import { getDashboardNavItems } from "@/lib/dashboard-nav";
import { getCompareIds } from "@/lib/compare";

const API_BASE = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000").replace(
  /\/+$/,
  ""
);

const navLinks = [
  { href: "/catalog", label: "Catalog" },
  { href: "/categories", label: "Categories" },
  { href: "/sell", label: "Sell" },
];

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

export function Navbar({
  user = null,
  cartCount = 0,
  wishlistCount = 0,
  onSearch,
  onSignOut,
  variant = "default",
}) {
  const pathname = usePathname();
  const router = useRouter();
  const menuRef = useRef(null);
  const closeTimerRef = useRef(null);
  const { theme, toggleTheme } = useTheme();

  const isDashboard = variant === "dashboard";

  const [query, setQuery] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [imgError, setImgError] = useState(false);
  const [sessionUser, setSessionUser] = useState(user);
  const [liveCartCount, setLiveCartCount] = useState(cartCount);
  const [liveWishlistCount, setLiveWishlistCount] = useState(wishlistCount);
  const [liveCompareCount, setLiveCompareCount] = useState(0);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    setSessionUser(user);
  }, [user]);

  useEffect(() => {
    setImgError(false);
  }, [user?.image, sessionUser?.image]);

  useEffect(() => {
    setLiveCartCount(cartCount);
  }, [cartCount]);

  useEffect(() => {
    setLiveWishlistCount(wishlistCount);
  }, [wishlistCount]);

  useEffect(() => {
    function handleScroll() {
      setScrolled(window.scrollY > 8);
    }
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    setLiveCompareCount(getCompareIds().length);

    function handleCompareUpdated(event) {
      const nextCount = event?.detail?.count;
      if (typeof nextCount === "number") {
        setLiveCompareCount(nextCount);
      } else if (Array.isArray(event?.detail?.ids)) {
        setLiveCompareCount(event.detail.ids.length);
      } else {
        setLiveCompareCount(getCompareIds().length);
      }
    }

    window.addEventListener("pixelmart:compare-updated", handleCompareUpdated);
    return () => {
      window.removeEventListener(
        "pixelmart:compare-updated",
        handleCompareUpdated
      );
    };
  }, [pathname]);

  useEffect(() => {
    function handleOutsideClick(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    }
    function handleEscape(e) {
      if (e.key === "Escape") setMenuOpen(false);
    }
    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
      if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    };
  }, []);

  useEffect(() => {
    setMenuOpen(false);
    setMobileOpen(false);
  }, [pathname]);

  const activeUser = sessionUser || user;
  const activeUserId = activeUser?.id || user?.id || "";
  const activeRole = String(activeUser?.role || "buyer").toLowerCase();
  const showCommerceActions = activeRole !== "admin";

  useEffect(() => {
    let active = true;

    async function syncSessionAndCounts() {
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

      const role = String(resolvedUser?.role || "buyer").toLowerCase();
      if (!resolvedUser || role === "admin") {
        if (active) {
          setLiveCartCount(0);
          setLiveWishlistCount(0);
        }
        return;
      }

      try {
        const [cartRes, wishRes] = await Promise.all([
          fetch(`${API_BASE}/api/cart`, {
            credentials: "include",
            cache: "no-store",
          }),
          fetch(`${API_BASE}/api/wishlist`, {
            credentials: "include",
            cache: "no-store",
          }),
        ]);
        if (!active) return;

        if (cartRes.ok) {
          const cartData = await cartRes.json().catch(() => ({}));
          const items = cartData?.data?.items ?? cartData?.items ?? [];
          if (Array.isArray(items)) {
            const totalQty = items.reduce(
              (sum, item) => sum + Number(item?.quantity ?? 1),
              0
            );
            setLiveCartCount(totalQty);
          }
        }

        if (wishRes.ok) {
          const wishData = await wishRes.json().catch(() => ({}));
          const items =
            wishData?.data ??
            wishData?.items ??
            wishData?.wishlist ??
            wishData?.data?.items ??
            [];
          if (Array.isArray(items)) {
            setLiveWishlistCount(items.length);
          }
        }
      } catch {}
    }

    syncSessionAndCounts();

    function handleCartUpdated(event) {
      const nextCount = event?.detail?.count;
      if (typeof nextCount === "number") {
        setLiveCartCount(nextCount);
      } else {
        syncSessionAndCounts();
      }
    }

    function handleWishlistUpdated(event) {
      const detail = event?.detail;
      if (typeof detail?.count === "number") {
        setLiveWishlistCount(detail.count);
      } else if (Array.isArray(detail?.ids)) {
        setLiveWishlistCount(detail.ids.length);
      } else if (typeof detail?.wishlisted === "boolean") {
        setLiveWishlistCount((prev) =>
          Math.max(0, prev + (detail.wishlisted ? 1 : -1))
        );
      } else {
        syncSessionAndCounts();
      }
    }

    window.addEventListener("pixelmart:cart-updated", handleCartUpdated);
    window.addEventListener("pixelmart:wishlist-updated", handleWishlistUpdated);
    return () => {
      active = false;
      window.removeEventListener("pixelmart:cart-updated", handleCartUpdated);
      window.removeEventListener(
        "pixelmart:wishlist-updated",
        handleWishlistUpdated
      );
    };
  }, [pathname, activeUserId]);

  function clearCloseTimer() {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }

  function handleMenuEnter() {
    clearCloseTimer();
    setMenuOpen(true);
  }

  function handleMenuLeave() {
    clearCloseTimer();
    closeTimerRef.current = setTimeout(() => {
      setMenuOpen(false);
    }, 140);
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (onSearch) {
      onSearch(query.trim());
    } else if (query.trim()) {
      router.push(`/catalog?search=${encodeURIComponent(query.trim())}`);
    }
  }

  async function handleSignOut() {
    setMenuOpen(false);
    if (onSignOut) {
      await onSignOut();
      return;
    }
    try {
      await authClient.signOut();
    } finally {
      setSessionUser(null);
      setLiveCartCount(0);
      setLiveWishlistCount(0);
      router.replace("/login");
      router.refresh();
    }
  }

  const roleItems = useMemo(() => getDashboardNavItems(activeRole), [activeRole]);
  const avatarSrc = !imgError && activeUser?.image ? activeUser.image : "";
  const initials = getInitials(activeUser?.name || activeUser?.email);
  const isDark = theme === "dark";

  return (
    <header
      className={`sticky top-0 z-50 w-full border-b border-border bg-background/90 backdrop-blur-md supports-[backdrop-filter]:bg-background/80 transition-shadow ${
        scrolled ? "shadow-sm" : ""
      }`}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-7">
          <Logo />
          {!isDashboard && (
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
          )}
        </div>

        {!isDashboard && (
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
        )}

        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
            title={isDark ? "Light mode" : "Dark mode"}
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-border bg-card text-muted-foreground transition-colors hover:border-primary/40 hover:bg-muted hover:text-foreground"
          >
            {isDark ? (
              <Sun className="h-4 w-4 text-amber-400" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </button>

          {showCommerceActions && (
            <>
              <Link
                href="/compare"
                aria-label="Compare products"
                className="relative inline-flex h-9 w-9 items-center justify-center rounded-lg border border-transparent text-muted-foreground transition-colors hover:border-border hover:bg-muted hover:text-foreground"
              >
                <GitCompareArrows className="h-4 w-4" />
                {liveCompareCount > 0 && (
                  <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-amber-500 px-1 font-mono text-[10px] font-bold text-white">
                    {liveCompareCount}
                  </span>
                )}
              </Link>

              <Link
                href="/dashboard/buyer/wishlist"
                aria-label="Wishlist"
                className="relative inline-flex h-9 w-9 items-center justify-center rounded-lg border border-transparent text-muted-foreground transition-colors hover:border-border hover:bg-muted hover:text-foreground"
              >
                <Heart className="h-4 w-4" />
                {liveWishlistCount > 0 && (
                  <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 font-mono text-[10px] font-bold text-primary-foreground">
                    {liveWishlistCount}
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
            </>
          )}

          {activeUser ? (
            <div
              ref={menuRef}
              className="relative"
              onMouseEnter={handleMenuEnter}
              onMouseLeave={handleMenuLeave}
            >
              <button
                type="button"
                aria-expanded={menuOpen}
                aria-haspopup="menu"
                aria-label={activeUser.name || "Account menu"}
                onClick={() => {
                  clearCloseTimer();
                  setMenuOpen((prev) => !prev);
                }}
                className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-border bg-card py-1 pr-2.5 pl-1 text-sm font-medium text-foreground transition-colors hover:border-primary/40 hover:bg-muted"
              >
                {avatarSrc ? (
                  <img
                    src={avatarSrc}
                    alt={activeUser.name || "User avatar"}
                    onError={() => setImgError(true)}
                    className="h-7 w-7 rounded-full object-cover ring-1 ring-border"
                  />
                ) : (
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary/15 text-xs font-bold text-primary">
                    {initials}
                  </span>
                )}

                <ChevronDown
                  className={`h-3.5 w-3.5 text-muted-foreground transition-transform ${
                    menuOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {menuOpen && (
                <div
                  role="menu"
                  className="absolute right-0 z-50 mt-2 w-64 rounded-2xl border border-border bg-card p-2 text-foreground shadow-lg"
                >
                  <div className="flex items-center gap-3 border-b border-border px-3 py-2.5">
                    {avatarSrc ? (
                      <img
                        src={avatarSrc}
                        alt={activeUser.name || "User avatar"}
                        onError={() => setImgError(true)}
                        className="h-9 w-9 shrink-0 rounded-full object-cover ring-1 ring-border"
                      />
                    ) : (
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/15 text-xs font-bold text-primary">
                        {initials}
                      </span>
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-foreground">
                        {activeUser.name || "User"}
                      </p>
                      <p className="truncate text-[11px] text-muted-foreground">
                        {activeUser.email || ""}
                      </p>
                      <span className="mt-1 inline-block rounded-full bg-accent px-2 py-0.5 font-mono text-[10px] font-semibold uppercase text-primary">
                        {activeRole}
                      </span>
                    </div>
                  </div>

                  <div className="py-1.5">
                    {roleItems.map((item) => {
                      const Icon = item.icon;
                      const isCurrent = pathname === item.href;
                      return (
                        <Link
                          key={item.href}
                          href={item.href}
                          role="menuitem"
                          onClick={() => setMenuOpen(false)}
                          className={`flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm transition ${
                            isCurrent
                              ? "bg-accent font-semibold text-foreground"
                              : "text-foreground/90 hover:bg-accent hover:text-foreground"
                          }`}
                        >
                          <Icon className="h-4 w-4 shrink-0 text-primary" />
                          <span>{item.label}</span>
                        </Link>
                      );
                    })}
                  </div>

                  <div className="border-t border-border pt-1.5">
                    <button
                      type="button"
                      role="menuitem"
                      onClick={handleSignOut}
                      style={{ color: "#dc2626" }}
                      className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium !text-red-600 transition hover:!bg-red-50"
                    >
                      <LogOut className="h-4 w-4 shrink-0 !text-red-600" />
                      <span>Sign out</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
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
          {!isDashboard && (
            <>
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
            </>
          )}

          {activeUser ? (
            <div className="space-y-1 border-t border-border pt-3">
              <div className="flex items-center gap-2.5 px-3 py-1.5">
                {avatarSrc ? (
                  <img
                    src={avatarSrc}
                    alt={activeUser.name || "User avatar"}
                    onError={() => setImgError(true)}
                    className="h-8 w-8 rounded-full object-cover ring-1 ring-border"
                  />
                ) : (
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/15 text-xs font-bold text-primary">
                    {initials}
                  </span>
                )}
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold">
                    {activeUser.name || activeUser.email}
                  </p>
                  <p className="font-mono text-[10px] uppercase text-primary">
                    {activeRole}
                  </p>
                </div>
              </div>
              {roleItems.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-foreground hover:bg-muted"
                  >
                    <Icon className="h-4 w-4 text-primary" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  handleSignOut();
                }}
                style={{ color: "#dc2626" }}
                className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium !text-red-600 hover:!bg-red-50"
              >
                <LogOut className="h-4 w-4 !text-red-600" />
                <span>Sign out</span>
              </button>
            </div>
          ) : (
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

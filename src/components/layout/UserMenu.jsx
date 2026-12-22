"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ChevronDown,
  LayoutDashboard,
  ShoppingBag,
  Star,
  User,
  Package,
  PlusCircle,
  TrendingUp,
  Wallet,
  Users,
  ShieldCheck,
  ClipboardList,
  CreditCard,
  LogOut,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";

const ROLE_LINKS = {
  buyer: [
    { href: "/dashboard/buyer", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/buyer/purchases", label: "My Purchases", icon: ShoppingBag },
    { href: "/dashboard/buyer/reviews", label: "My Reviews", icon: Star },
    { href: "/dashboard/buyer/profile", label: "Profile", icon: User },
  ],
  seller: [
    { href: "/dashboard/seller", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/seller/products", label: "My Products", icon: Package },
    { href: "/dashboard/seller/products/add", label: "Add Product", icon: PlusCircle },
    { href: "/dashboard/seller/sales", label: "Sales History", icon: TrendingUp },
    { href: "/dashboard/seller/earnings", label: "Earnings", icon: Wallet },
    { href: "/dashboard/seller/reviews", label: "Reviews", icon: Star },
    { href: "/dashboard/seller/profile", label: "Seller Profile", icon: User },
  ],
  admin: [
    { href: "/dashboard/admin", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/admin/users", label: "Users", icon: Users },
    { href: "/dashboard/admin/sellers", label: "Seller Applications", icon: ShieldCheck },
    { href: "/dashboard/admin/products", label: "Products", icon: Package },
    { href: "/dashboard/admin/orders", label: "Orders", icon: ClipboardList },
    { href: "/dashboard/admin/payments", label: "Payments", icon: CreditCard },
    { href: "/dashboard/admin/reviews", label: "Reviews", icon: Star },
  ],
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

export function UserMenu({ user }) {
  const router = useRouter();
  const containerRef = useRef(null);
  const closeTimerRef = useRef(null);

  const [open, setOpen] = useState(false);
  const [imgError, setImgError] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const role = String(user?.role || "buyer").toLowerCase();
  const navItems = useMemo(() => ROLE_LINKS[role] || ROLE_LINKS.buyer, [role]);

  useEffect(() => {
    setImgError(false);
  }, [user?.image]);

  useEffect(() => {
    function handleOutsideClick(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    }
    function handleEscape(e) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
      if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    };
  }, []);

  function clearCloseTimer() {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }

  function handleMouseEnter() {
    clearCloseTimer();
    setOpen(true);
  }

  function handleMouseLeave() {
    clearCloseTimer();
    closeTimerRef.current = setTimeout(() => {
      setOpen(false);
    }, 140);
  }

  async function handleLogout() {
    setSigningOut(true);
    try {
      await authClient.signOut?.();
    } finally {
      setOpen(false);
      setSigningOut(false);
      router.replace("/login");
      router.refresh();
    }
  }

  if (!user) return null;

  const avatarSrc = !imgError && user.image ? user.image : "";

  return (
    <div
      ref={containerRef}
      className="relative"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <button
        type="button"
        aria-expanded={open}
        aria-haspopup="menu"
        onClick={() => {
          clearCloseTimer();
          setOpen((prev) => !prev);
        }}
        className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-border bg-card py-1 pr-3 pl-1 text-sm font-medium text-foreground shadow-2xs transition hover:border-primary/40 hover:bg-accent"
      >
        {avatarSrc ? (
          <img
            src={avatarSrc}
            alt={user.name || "User avatar"}
            onError={() => setImgError(true)}
            className="h-7 w-7 rounded-full object-cover ring-1 ring-border"
          />
        ) : (
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary/15 text-xs font-bold text-primary">
            {getInitials(user.name)}
          </span>
        )}
        <span className="max-w-[120px] truncate">{user.name || "Account"}</span>
        <ChevronDown
          className={`h-3.5 w-3.5 text-muted-foreground transition-transform ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 z-50 mt-2 w-64 rounded-2xl border border-border bg-card p-2 text-foreground shadow-lg"
        >
          <div className="flex items-center gap-3 border-b border-border px-3 py-2.5">
            {avatarSrc ? (
              <img
                src={avatarSrc}
                alt={user.name || "User avatar"}
                onError={() => setImgError(true)}
                className="h-9 w-9 shrink-0 rounded-full object-cover ring-1 ring-border"
              />
            ) : (
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/15 text-xs font-bold text-primary">
                {getInitials(user.name)}
              </span>
            )}
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-foreground">
                {user.name || "User"}
              </p>
              <p className="truncate text-[11px] text-muted-foreground">
                {user.email || ""}
              </p>
              <span className="mt-1 inline-block rounded-full bg-accent px-2 py-0.5 font-mono text-[10px] font-semibold uppercase text-primary">
                {role}
              </span>
            </div>
          </div>

          <div className="py-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  role="menuitem"
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-foreground/90 transition hover:bg-accent hover:text-foreground"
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
              disabled={signingOut}
              onClick={handleLogout}
              className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-destructive transition hover:bg-destructive/10"
            >
              <LogOut className="h-4 w-4 shrink-0" />
              <span>{signingOut ? "Logging out..." : "Logout"}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Logo } from "@/components/layout/Logo";

const ROLE_FOOTER_LINKS = {
  buyer: [
    { href: "/dashboard/buyer", label: "Overview" },
    { href: "/dashboard/buyer/purchases", label: "My Purchases" },
    { href: "/dashboard/buyer/wishlist", label: "Wishlist" },
    { href: "/dashboard/buyer/reviews", label: "My Reviews" },
    { href: "/dashboard/buyer/profile", label: "Profile" },
    { href: "/catalog", label: "Catalog" },
  ],
  seller: [
    { href: "/dashboard/seller", label: "Overview" },
    { href: "/dashboard/seller/products", label: "My Products" },
    { href: "/dashboard/seller/products/add", label: "Add Product" },
    { href: "/dashboard/seller/sales", label: "Sales History" },
    { href: "/dashboard/seller/earnings", label: "Earnings" },
    { href: "/dashboard/seller/reviews", label: "Reviews" },
    { href: "/dashboard/seller/profile", label: "Profile" },
  ],
  admin: [
    { href: "/dashboard/admin", label: "Overview" },
    { href: "/dashboard/admin/users", label: "Users" },
    { href: "/dashboard/admin/sellers", label: "Sellers" },
    { href: "/dashboard/admin/products", label: "Products" },
    { href: "/dashboard/admin/orders", label: "Orders" },
    { href: "/dashboard/admin/payments", label: "Payments" },
    { href: "/dashboard/admin/reviews", label: "Reviews" },
  ],
};

const ROLE_SUBTITLES = {
  buyer: "Buyer Library · Instant downloads & commercial license keys.",
  seller: "Creator Studio · 90% net creator share after 10% platform fee.",
  admin: "Governance Console · Moderation, RBAC, orders & audit logs.",
};

export function DashboardFooter({ role = "buyer" }) {
  const normalizedRole = String(role || "buyer").toLowerCase();
  const links = ROLE_FOOTER_LINKS[normalizedRole] || ROLE_FOOTER_LINKS.buyer;
  const subtitle = ROLE_SUBTITLES[normalizedRole] || ROLE_SUBTITLES.buyer;
  const [year, setYear] = useState(2026);

  useEffect(() => {
    setYear(new Date().getFullYear());
  }, []);

  return (
    <footer className="mt-auto border-t border-border bg-card">
      <div className="mx-auto flex max-w-7xl flex-col gap-5 px-4 py-6 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center justify-between gap-4 md:flex-row md:items-center">
          <div className="flex flex-col items-center space-y-1 text-center md:items-start md:text-left">
            <div className="flex items-center justify-center gap-2.5 md:justify-start">
              <Logo />
              <span className="rounded-full bg-accent px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase text-primary">
                {normalizedRole}
              </span>
            </div>
            <p className="text-xs text-muted-foreground">{subtitle}</p>
          </div>

          <nav
            aria-label={`${normalizedRole} footer navigation`}
            className="hidden flex-wrap items-center gap-x-4 gap-y-2 text-xs font-medium text-muted-foreground md:flex"
          >
            {links.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="transition-colors hover:text-foreground"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="flex flex-col items-center justify-between gap-2 border-t border-border pt-4 text-center text-xs text-muted-foreground md:flex-row md:items-center md:text-left">
          <p>© {year} PixelMart. All rights reserved.</p>
          <div className="hidden items-center gap-4 md:flex">
            <Link href="/catalog" className="hover:text-foreground">
              Storefront
            </Link>
            <Link href="/become-a-seller" className="hover:text-foreground">
              Become a Seller
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
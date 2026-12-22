import {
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
} from "lucide-react";

export const ROLE_MENU_ITEMS = {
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

export function getDashboardNavItems(role) {
  const key = String(role || "buyer").toLowerCase();
  return ROLE_MENU_ITEMS[key] || ROLE_MENU_ITEMS.buyer;
}
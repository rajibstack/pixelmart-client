import {
  LayoutDashboard,
  Users,
  Store,
  Package,
  PlusCircle,
  ShoppingBag,
  CreditCard,
  Star,
  TrendingUp,
  Wallet,
  UserCircle,
  Heart,
} from "lucide-react";

const ADMIN_NAV = [
  { href: "/dashboard/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/dashboard/admin/users", label: "Users", icon: Users },
  { href: "/dashboard/admin/sellers", label: "Seller Applications", icon: Store },
  { href: "/dashboard/admin/products", label: "Products", icon: Package },
  { href: "/dashboard/admin/orders", label: "Orders", icon: ShoppingBag },
  { href: "/dashboard/admin/payments", label: "Payments", icon: CreditCard },
  { href: "/dashboard/admin/reviews", label: "Reviews", icon: Star },
];

const SELLER_NAV = [
  { href: "/dashboard/seller", label: "Overview", icon: LayoutDashboard },
  { href: "/dashboard/seller/products", label: "My Products", icon: Package },
  { href: "/dashboard/seller/products/add", label: "Add Product", icon: PlusCircle },
  { href: "/dashboard/seller/sales", label: "Sales History", icon: TrendingUp },
  { href: "/dashboard/seller/earnings", label: "Earnings", icon: Wallet },
  { href: "/dashboard/seller/reviews", label: "Reviews", icon: Star },
  { href: "/dashboard/seller/profile", label: "Seller Profile", icon: UserCircle },
];

const BUYER_NAV = [
  { href: "/dashboard/buyer", label: "Overview", icon: LayoutDashboard },
  { href: "/dashboard/buyer/purchases", label: "My Purchases", icon: ShoppingBag },
  { href: "/dashboard/buyer/wishlist", label: "Wishlist", icon: Heart },
  { href: "/dashboard/buyer/reviews", label: "My Reviews", icon: Star },
  { href: "/dashboard/buyer/profile", label: "Profile", icon: UserCircle },
];

export function getDashboardNavItems(role) {
  const normalized = String(role || "buyer").toLowerCase();
  if (normalized === "admin") return ADMIN_NAV;
  if (normalized === "seller") return SELLER_NAV;
  return BUYER_NAV;
}
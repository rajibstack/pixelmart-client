"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

const API_BASE = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000").replace(
  /\/+$/,
  ""
);

const ROLE_HOME = {
  admin: "/dashboard/admin",
  seller: "/dashboard/seller",
  buyer: "/dashboard/buyer",
};

export default function DashboardIndexPage() {
  const router = useRouter();

  useEffect(() => {
    let active = true;

    async function redirectByRole() {
      try {
        const session = await authClient.getSession();
        if (!active) return;

        let user = session?.data?.user || null;

        if (!user) {
          const res = await fetch(`${API_BASE}/api/auth/me`, {
            credentials: "include",
            cache: "no-store",
          }).catch(() => null);

          if (res?.ok) {
            const payload = await res.json().catch(() => ({}));
            user = payload?.user || payload?.data?.user || payload?.data || null;
          }
        }

        if (!active) return;

        if (!user) {
          router.replace("/login?next=/dashboard");
          return;
        }

        const role = String(user.role || "buyer").toLowerCase();
        router.replace(ROLE_HOME[role] || "/dashboard/buyer");
      } catch {
        if (active) router.replace("/login?next=/dashboard");
      }
    }

    redirectByRole();
    return () => {
      active = false;
    };
  }, [router]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-muted/30 text-sm text-muted-foreground">
      Redirecting to your dashboard...
    </div>
  );
}
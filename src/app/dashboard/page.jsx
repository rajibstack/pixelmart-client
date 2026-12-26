"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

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

        const user = session?.data?.user || null;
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
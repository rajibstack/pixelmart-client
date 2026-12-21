"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

export default function DashboardRedirectPage() {
  const router = useRouter();

  useEffect(() => {
    let active = true;

    async function resolveDashboard() {
      try {
        const session = await authClient.getSession();
        if (!active) return;

        const user = session?.data?.user;
        if (!user) {
          router.replace("/login?next=/dashboard");
          return;
        }

        if (user.role === "admin") {
          router.replace("/dashboard/admin");
        } else if (user.role === "seller") {
          router.replace("/dashboard/seller");
        } else {
          router.replace("/dashboard/buyer");
        }
      } catch {
        if (active) router.replace("/login");
      }
    }

    resolveDashboard();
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
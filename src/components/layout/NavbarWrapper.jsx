"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Navbar } from "@/components/layout/Navbar";
import { authClient } from "@/lib/auth-client";
import { apiFetch } from "@/lib/api";

export function NavbarWrapper() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [cartCount, setCartCount] = useState(0);
  const [wishlistCount, setWishlistCount] = useState(0);

  useEffect(() => {
    let active = true;

    async function loadSessionAndCounts() {
      try {
        const session = await authClient.getSession();
        if (!active) return;
        const currentUser = session?.data?.user || null;
        setUser(currentUser);

        if (currentUser) {
          const [cartRes, wishRes] = await Promise.allSettled([
            apiFetch("/api/cart"),
            apiFetch("/api/wishlist"),
          ]);
          if (!active) return;
          if (cartRes.status === "fulfilled") {
            const items = cartRes.value?.data?.items || cartRes.value?.items || [];
            setCartCount(items.length);
          }
          if (wishRes.status === "fulfilled") {
            const items = wishRes.value?.data?.items || wishRes.value?.items || [];
            setWishlistCount(items.length);
          }
        }
      } catch {
        if (active) setUser(null);
      }
    }

    loadSessionAndCounts();
    return () => {
      active = false;
    };
  }, []);

  function handleSearch(query) {
    router.push(query ? `/catalog?q=${encodeURIComponent(query)}` : "/catalog");
  }

  async function handleSignOut() {
    await authClient.signOut();
    setUser(null);
    setCartCount(0);
    setWishlistCount(0);
    router.push("/login");
    router.refresh();
  }

  return (
    <Navbar
      user={user}
      cartCount={cartCount}
      wishlistCount={wishlistCount}
      onSearch={handleSearch}
      onSignOut={handleSignOut}
    />
  );
}
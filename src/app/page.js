"use client"
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Sparkles, ArrowRight, Layers, Code2, Palette } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/Button";
import { FeaturedProductsSection } from "@/components/home/FeaturedProductsSection";
import { TrendingProductsSection } from "@/components/home/TrendingProductsSection";
import { FeaturedCreatorsSection } from "@/components/home/FeaturedCreatorsSection";
import { WhyChooseSection } from "@/components/home/WhyChooseSection";
import { CustomerReviewsSection } from "@/components/home/CustomerReviewsSection";
import { HowItWorksSection } from "@/components/home/HowItWorksSection";
import { BecomeSellerSection } from "@/components/home/BecomeSellerSection";
import { RoleWorkflowsSection } from "@/components/home/RoleWorkflowsSection";
import { authClient } from "@/lib/auth-client";

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const featuredCategories = [
  {
    title: "UI Kits & Design Systems",
    tag: "FIGMA / TOKENS",
    count: "140+ assets",
    category: "UI Kits",
    icon: Palette,
  },
  {
    title: "Next.js & SaaS Starters",
    tag: "APP ROUTER",
    count: "85+ templates",
    category: "Templates",
    icon: Code2,
  },
  {
    title: "Icon & Brand Packs",
    tag: "SVG / VECTOR",
    count: "210+ packs",
    category: "Icons",
    icon: Layers,
  },
];

function extractArray(payload, key) {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.data)) return payload.data;
  if (key && Array.isArray(payload?.[key])) return payload[key];
  return [];
}

export default function Home() {
  const router = useRouter();
  const [featured, setFeatured] = useState([]);
  const [trending, setTrending] = useState([]);
  const [publicCreators, setPublicCreators] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [wishlistIds, setWishlistIds] = useState([]);
  const [toastMessage, setToastMessage] = useState("");

  const session = authClient?.useSession?.();
  const currentUser = session?.data?.user || null;

  function handleSearch(query) {
    const trimmed = String(query || "").trim();
    router.push(trimmed ? `/catalog?q=${encodeURIComponent(trimmed)}` : "/catalog");
  }

  useEffect(() => {
    let active = true;
    async function loadHomeData() {
      try {
        const [featuredRes, trendingRes, creatorsRes, reviewsRes] = await Promise.all([
          fetch(`${API_BASE}/api/products?status=approved&limit=6`, {
            cache: "no-store",
          }),
          fetch(
            `${API_BASE}/api/products?status=approved&sort=best-selling&limit=6`,
            { cache: "no-store" }
          ),
          fetch(`${API_BASE}/api/creators?limit=4`, {
            cache: "no-store",
          }).catch(() => null),
          fetch(`${API_BASE}/api/reviews?limit=4`, { cache: "no-store" }).catch(
            () => null
          ),
        ]);

        const featuredJson = featuredRes?.ok ? await featuredRes.json() : [];
        const trendingJson = trendingRes?.ok ? await trendingRes.json() : [];
        const creatorsJson = creatorsRes?.ok ? await creatorsRes.json() : [];
        const reviewsJson = reviewsRes?.ok ? await reviewsRes.json() : [];

        if (!active) return;

        const featuredList = extractArray(featuredJson, "products");
        const trendingList = extractArray(trendingJson, "products").sort(
          (a, b) => Number(b.totalSales || 0) - Number(a.totalSales || 0)
        );

        setFeatured(featuredList);
        setTrending(trendingList.length > 0 ? trendingList : featuredList);
        setPublicCreators(extractArray(creatorsJson, "creators"));
        setReviews(extractArray(reviewsJson, "reviews"));
      } catch {
        if (active) {
          setFeatured([]);
          setTrending([]);
          setPublicCreators([]);
          setReviews([]);
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    loadHomeData();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("pixelmart_wishlist") || "[]");
      if (Array.isArray(saved)) setWishlistIds(saved);
    } catch {
      setWishlistIds([]);
    }
  }, []);

  const creators = useMemo(() => {
    const map = new Map();
    [...featured, ...trending].forEach((item) => {
      const sellerId = String(
        item?.sellerId || item?.seller?._id || item?.seller?.id || ""
      );
      const name = item?.sellerName || item?.seller?.name || "Verified Creator";
      const image =
        item?.sellerImage || item?.seller?.image || item?.seller?.avatar || "";
      const key = sellerId || name;
      const prev = map.get(key);
      if (prev) {
        prev.count += 1;
        if (image) prev.image = image;
      } else {
        map.set(key, { sellerId, name, image, count: 1 });
      }
    });

    for (const apiCreator of publicCreators) {
      const sellerId = String(apiCreator?.sellerId || "");
      const name = apiCreator?.name || "Verified Creator";
      const key = sellerId || name;
      const existing = map.get(key);
      if (existing) {
        existing.name = name;
        existing.image = apiCreator?.image || existing.image || "";
        existing.count = Number(apiCreator?.count || existing.count || 0);
      } else {
        map.set(key, {
          sellerId,
          name,
          image: apiCreator?.image || "",
          count: Number(apiCreator?.count || 0),
        });
      }
    }

    return Array.from(map.values()).slice(0, 4);
  }, [featured, trending, publicCreators]);

  function notify(msg) {
    setToastMessage(msg);
    window.clearTimeout(window.__pmToastTimer);
    window.__pmToastTimer = window.setTimeout(() => setToastMessage(""), 2400);
  }

  function handleToggleWishlist(productId) {
    const id = String(productId);
    const next = wishlistIds.includes(id)
      ? wishlistIds.filter((item) => item !== id)
      : [...wishlistIds, id];
    setWishlistIds(next);
    localStorage.setItem("pixelmart_wishlist", JSON.stringify(next));
    window.dispatchEvent(new Event("pixelmart:wishlist-updated"));
    notify(next.includes(id) ? "Added to wishlist" : "Removed from wishlist");
  }

  function handleAddToCart(product) {
    try {
      const current = JSON.parse(localStorage.getItem("pixelmart_cart") || "[]");
      const id = String(product?._id || product?.id);
      const existing = current.find((item) => String(item.id) === id);
      const next = existing
        ? current.map((item) =>
            String(item.id) === id ? { ...item, qty: (item.qty || 1) + 1 } : item
          )
        : [
            ...current,
            {
              id,
              title: product?.title || product?.name || "Digital Asset",
              price: Number(product?.discountPrice || product?.price || 0),
              category: product?.category || "UI Kits",
              qty: 1,
            },
          ];
      localStorage.setItem("pixelmart_cart", JSON.stringify(next));
      window.dispatchEvent(new Event("pixelmart:cart-updated"));
      notify("Added to cart");
    } catch {
      notify("Could not update cart");
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <Navbar onSearch={handleSearch} />

      {toastMessage ? (
        <div className="fixed bottom-5 right-5 z-50 rounded-lg border border-border bg-card px-4 py-2.5 text-sm font-medium text-foreground shadow-lg">
          {toastMessage}
        </div>
      ) : null}

      <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-12 px-4 py-12 sm:px-6 lg:px-8">
        <section className="rounded-3xl border border-border bg-muted/50 px-6 py-12 sm:px-12">
          <div className="max-w-2xl space-y-5">
            <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 font-mono text-xs font-medium text-muted-foreground">
              <Sparkles className="h-3.5 w-3.5 text-primary" />
              <span>Digital Product Marketplace</span>
            </div>
            <h1 className="text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl">
              Ship faster with{" "}
              <span className="bg-[image:var(--brand-gradient)] bg-clip-text text-transparent">
                production-ready
              </span>{" "}
              digital assets.
            </h1>
            <p className="text-base leading-relaxed text-muted-foreground sm:text-lg">
              Discover UI kits, Next.js starters, and design systems with instant
              licensing and Stripe checkout.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <Link href="/catalog">
                <Button className="h-11 px-5">
                  Explore Catalog
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href={currentUser ? "/dashboard" : "/become-a-seller"}>
                <Button variant="secondary" className="h-11 px-5">
                  {currentUser ? "Open Dashboard" : "Start Selling"}
                </Button>
              </Link>
            </div>
          </div>
        </section>

        <section className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {featuredCategories.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.title}
                href={`/catalog?category=${encodeURIComponent(item.category)}`}
                className="group rounded-2xl border border-border bg-card p-6 transition hover:border-primary/40 hover:shadow-md"
              >
                <div className="mb-4 flex items-center justify-between">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent text-primary">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="font-mono text-xs text-muted-foreground">
                    {item.tag}
                  </span>
                </div>
                <h2 className="text-lg font-bold text-foreground group-hover:text-primary">
                  {item.title}
                </h2>
                <p className="mt-1 font-mono text-xs text-muted-foreground">
                  {item.count}
                </p>
              </Link>
            );
          })}
        </section>

        <FeaturedProductsSection
          products={featured}
          loading={loading}
          wishlistIds={wishlistIds}
          onToggleWishlist={handleToggleWishlist}
          onAddToCart={handleAddToCart}
        />

        <TrendingProductsSection
          products={trending}
          loading={loading}
          wishlistIds={wishlistIds}
          onToggleWishlist={handleToggleWishlist}
          onAddToCart={handleAddToCart}
        />

        <FeaturedCreatorsSection creators={creators} />

        <WhyChooseSection />

        <CustomerReviewsSection reviews={reviews} />

        <HowItWorksSection />

        <BecomeSellerSection />

        <RoleWorkflowsSection />
      </main>

      <Footer />
    </div>
  );
}
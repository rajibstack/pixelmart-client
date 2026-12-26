"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Code2,
  FileCode2,
  LayoutTemplate,
  Palette,
  Sparkles,
  BookOpen,
  ShieldCheck,
  Zap,
  Layers,
  Wallet,
  ChevronDown,
  Menu,
  X,
} from "lucide-react";
import { Logo } from "@/components/layout/Logo";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { authClient } from "@/lib/auth-client";

const STATS = [
  { label: "Creator Revenue Share", value: "85%", note: "Instant Stripe settlement" },
  { label: "License Formats", value: "ZIP / Git", note: "Verified buyer downloads" },
  { label: "Review Turnaround", value: "< 24h", note: "Quality & security check" },
  { label: "Supported Categories", value: "6 Core", note: "UI Kits to E-Books" },
];

const CATEGORIES = [
  {
    name: "UI Kits",
    slug: "UI Kits",
    icon: LayoutTemplate,
    desc: "Figma, Tailwind, and React component libraries.",
  },
  {
    name: "Templates",
    slug: "Templates",
    icon: FileCode2,
    desc: "SaaS storefronts, landing pages, and admin shells.",
  },
  {
    name: "Source Code",
    slug: "Source Code",
    icon: Code2,
    desc: "Full-stack starters, APIs, webhooks, and CLI tools.",
  },
  {
    name: "Graphics",
    slug: "Graphics",
    icon: Palette,
    desc: "Mockups, social packs, and brand presentation kits.",
  },
  {
    name: "Icons",
    slug: "Icons",
    icon: Sparkles,
    desc: "Pixel-aligned vector sets and interface glyphs.",
  },
  {
    name: "E-Books",
    slug: "E-Books",
    icon: BookOpen,
    desc: "Architecture playbooks, guides, and handbooks.",
  },
];

const STEPS = [
  {
    step: "01",
    title: "Create & Verify Creator Account",
    desc: "Sign in with Better Auth and submit your creator profile for role verification.",
  },
  {
    step: "02",
    title: "Package & Publish Assets",
    desc: "Upload clean archives, preview media, changelog notes, and license tiers.",
  },
  {
    step: "03",
    title: "Sell & Track Analytics",
    desc: "Accept Stripe payments, deliver license keys automatically, and monitor payouts.",
  },
];

const FAQS = [
  {
    q: "Who can sell digital assets on PixelMart?",
    a: "Designers, frontend/full-stack developers, technical writers, and studios can apply for seller access and publish reviewed digital products.",
  },
  {
    q: "How do buyers receive files after checkout?",
    a: "Once Stripe confirms payment, buyers get immediate access to their purchased assets and order history inside their dashboard.",
  },
  {
    q: "Can I update a published product later?",
    a: "Yes. You can push new versions, update pricing/discounts, and manage listings directly from the seller dashboard.",
  },
];

function SellHeader() {
  const [mobileOpen, setMobileOpen] = useState(false);

  const links = [
    { href: "/", label: "Home" },
    { href: "/catalog", label: "Catalog" },
    { href: "/categories", label: "Categories" },
    { href: "/sell", label: "Sell", active: true },
    { href: "/dashboard", label: "Dashboard" },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex items-center gap-8">
          <Logo />
          <nav aria-label="Primary navigation" className="hidden items-center gap-6 md:flex">
            {links.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`text-sm font-medium transition ${
                  item.active
                    ? "text-primary"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="hidden items-center gap-2.5 md:flex">
          <Link href="/login?next=/sell">
            <Button variant="secondary" className="h-9 px-4 text-xs">
              Sign In
            </Button>
          </Link>
          <Link href="/dashboard/seller/products/add">
            <Button className="h-9 px-4 text-xs">Start Selling</Button>
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Toggle menu"
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-border text-foreground md:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-border bg-background px-4 py-4 md:hidden">
          <div className="flex flex-col gap-2">
            {links.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`rounded-xl px-3 py-2 text-sm font-medium ${
                  item.active
                    ? "bg-accent text-primary"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                {item.label}
              </Link>
            ))}
            <div className="mt-2 flex gap-2 border-t border-border pt-2">
              <Link href="/login?next=/sell" className="flex-1" onClick={() => setMobileOpen(false)}>
                <Button variant="secondary" className="h-9 w-full text-xs">
                  Sign In
                </Button>
              </Link>
              <Link
                href="/dashboard/seller/products/add"
                className="flex-1"
                onClick={() => setMobileOpen(false)}
              >
                <Button className="h-9 w-full text-xs">Start Selling</Button>
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

export default function SellPage() {
  const router = useRouter();
  const [starting, setStarting] = useState(false);
  const [openFaq, setOpenFaq] = useState(0);

  async function handleStartSelling() {
    setStarting(true);
    try {
      const session = await authClient.getSession().catch(() => null);
      const user = session?.data?.user || null;

      if (!user) {
        router.push("/login?next=/dashboard/seller/products/add");
        return;
      }

      const role = String(user.role || "buyer").toLowerCase();
      if (role === "admin" || role === "seller") {
        router.push("/dashboard/seller/products/add");
      } else {
        router.push("/dashboard/buyer");
      }
    } finally {
      setStarting(false);
    }
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <SellHeader />

      <main className="mx-auto w-full max-w-6xl min-w-0 space-y-12 px-4 py-10 sm:px-6 sm:py-14">
        {/* Hero */}
        <section className="grid gap-8 rounded-3xl border border-border bg-card p-6 shadow-xs sm:p-10 lg:grid-cols-12 lg:items-center">
          <div className="space-y-5 lg:col-span-7">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="secondary" className="font-mono text-[11px] uppercase">
                Creator Program
              </Badge>
              <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                <ShieldCheck className="h-3.5 w-3.5 text-primary" />
                Stripe Checkout & Verified Licenses
              </span>
            </div>

            <h1 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-5xl sm:leading-[1.1]">
              Turn your digital craft into{" "}
              <span className="bg-[image:var(--brand-gradient)] bg-clip-text text-transparent">
                recurring revenue
              </span>
            </h1>

            <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
              Publish UI kits, Next.js starters, source code, graphics, icons, and technical
              e-books on PixelMart with built-in catalog discovery, role-based dashboards, and
              automated delivery.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Button
                type="button"
                disabled={starting}
                onClick={handleStartSelling}
                className="h-11 px-6 text-sm"
              >
                {starting ? "Checking session..." : "Publish Your First Asset"}
                <ArrowRight className="h-4 w-4" />
              </Button>
              <Link href="/catalog">
                <Button variant="secondary" className="h-11 px-5 text-sm">
                  Explore Catalog
                  <ArrowUpRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
          </div>

          <div className="rounded-2xl border border-border bg-background p-5 lg:col-span-5">
            <div className="flex items-center justify-between border-b border-border pb-3.5">
              <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Creator Snapshot
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-accent px-2.5 py-0.5 font-mono text-[11px] font-medium text-primary">
                <Zap className="h-3 w-3" />
                Live Ready
              </span>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3.5">
              {STATS.map((item) => (
                <div
                  key={item.label}
                  className="rounded-xl border border-border bg-card p-3.5"
                >
                  <p className="text-[11px] font-medium text-muted-foreground">{item.label}</p>
                  <p className="mt-1 text-xl font-extrabold text-foreground">{item.value}</p>
                  <p className="mt-0.5 text-[11px] text-muted-foreground">{item.note}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section className="space-y-5">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="font-mono text-xs uppercase text-primary">Workflow</p>
              <h2 className="mt-1 text-2xl font-extrabold tracking-tight">
                How selling works
              </h2>
            </div>
            <Link
              href="/dashboard/seller"
              className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
            >
              Open Seller Dashboard
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            {STEPS.map((item) => (
              <div
                key={item.step}
                className="rounded-3xl border border-border bg-card p-6 shadow-xs"
              >
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-accent font-mono text-xs font-bold text-primary">
                  {item.step}
                </span>
                <h3 className="mt-4 text-lg font-bold text-foreground">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Supported Categories */}
        <section className="space-y-5">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="font-mono text-xs uppercase text-primary">Taxonomy</p>
              <h2 className="mt-1 text-2xl font-extrabold tracking-tight">
                Supported categories
              </h2>
            </div>
            <Link
              href="/categories"
              className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
            >
              Browse all categories
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {CATEGORIES.map((cat) => {
              const Icon = cat.icon || Layers;
              return (
                <Link
                  key={cat.slug}
                  href={`/catalog?category=${encodeURIComponent(cat.slug)}`}
                  className="group flex flex-col justify-between rounded-2xl border border-border bg-card p-5 transition hover:border-primary"
                >
                  <div className="flex items-start gap-3.5">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent text-primary">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="font-bold text-foreground group-hover:text-primary">
                        {cat.name}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                        {cat.desc}
                      </p>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Standards & Payout */}
        <section className="grid gap-5 rounded-3xl border border-border bg-card p-6 sm:p-8 lg:grid-cols-2">
          <div className="space-y-3">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase text-primary">
              <Wallet className="h-4 w-4" />
              Transparent Economics
            </div>
            <h2 className="text-2xl font-extrabold tracking-tight">
              Built for clean submission standards
            </h2>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Every listing supports clear pricing, coupon campaigns, buyer reviews, and
              role-protected management routes.
            </p>
          </div>

          <ul className="grid gap-3 text-sm sm:grid-cols-2">
            {[
              "Original work or properly licensed assets",
              "Clean folder structure & README docs",
              "Accurate live preview & screenshots",
              "Responsive & accessible UI components",
            ].map((point) => (
              <li
                key={point}
                className="flex items-start gap-2.5 rounded-2xl border border-border bg-background p-3.5 text-xs text-foreground"
              >
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* FAQ */}
        <section className="space-y-4">
          <h2 className="text-2xl font-extrabold tracking-tight">Frequently asked questions</h2>
          <div className="divide-y divide-border overflow-hidden rounded-3xl border border-border bg-card">
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q}>
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    className="flex w-full cursor-pointer items-center justify-between gap-4 px-6 py-4 text-left text-sm font-semibold text-foreground hover:bg-muted/40"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-muted-foreground transition-transform ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-6 pb-4 text-sm leading-relaxed text-muted-foreground">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </main>
    </div>
  );
}
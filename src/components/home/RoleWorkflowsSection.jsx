import Link from "next/link";
import { ArrowRight } from "lucide-react";

const ROLE_CARDS = [
  {
    title: "Buyers",
    desc: "Save wishlists, manage cart items, complete checkout, and download invoices.",
    href: "/dashboard/buyer",
  },
  {
    title: "Sellers",
    desc: "Publish assets, edit listings, track sales, and review earnings in one place.",
    href: "/dashboard/seller",
  },
  {
    title: "Admins",
    desc: "Moderate orders, payments, sellers, reviews, and platform-wide catalog health.",
    href: "/dashboard/admin",
  },
];

export function RoleWorkflowsSection() {
  return (
    <section className="border-t border-slate-100 bg-slate-50/70">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-6 md:grid-cols-3">
          {ROLE_CARDS.map((card) => (
            <div
              key={card.title}
              className="rounded-2xl border border-slate-200/90 bg-white p-6"
            >
              <h3 className="text-lg font-semibold text-slate-950">
                {card.title}
              </h3>
              <p className="mt-2 text-sm text-slate-600">{card.desc}</p>
              <Link
                href={card.href}
                className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-slate-900 hover:underline"
              >
                Go to workspace
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
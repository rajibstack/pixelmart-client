"use client";

import { useState } from "react";
import Link from "next/link";
import { Sparkles, Loader2, AlertCircle, ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";

const API_BASE = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000").replace(
  /\/+$/,
  ""
);

const QUICK_PROMPTS = [
  "Next.js SaaS dashboard UI kit",
  "E-commerce landing page template",
  "Brand identity & icon pack",
];

export function AiRecommendationPanel() {
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [summary, setSummary] = useState("");
  const [items, setItems] = useState([]);

  async function runRecommendation(promptText) {
    const trimmed = String(promptText || "").trim();
    if (!trimmed) {
      setError("Please describe what digital product you need.");
      return;
    }

    setLoading(true);
    setError("");
    setSummary("");

    try {
      const res = await fetch(`${API_BASE}/api/ai/recommendations`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ query: trimmed }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data?.message || "Could not fetch AI recommendations.");
      }

      setSummary(data?.summary || "Top matches from PixelMart catalog:");
      setItems(Array.isArray(data?.items) ? data.items : []);
    } catch (err) {
      setItems([]);
      setError(err?.message || "Network error while contacting AI assistant.");
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    runRecommendation(query);
  }

  return (
    <section className="rounded-3xl border border-border bg-card p-6 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <Badge variant="secondary" className="gap-1.5 font-mono text-[11px] uppercase">
            <Sparkles className="h-3.5 w-3.5 text-primary" />
            AI Discovery
          </Badge>
          <h2 className="mt-2 text-xl font-extrabold tracking-tight text-foreground">
            Smart Product Recommendations
          </h2>
          <p className="text-sm text-muted-foreground">
            Describe your project and get tailored digital assets from the live catalog.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-2.5 sm:flex-row">
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="e.g., Clean React dashboard template with charts..."
          disabled={loading}
          className="h-11 flex-1"
        />
        <Button type="submit" disabled={loading} className="h-11 px-5">
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Thinking...
            </>
          ) : (
            <>
              <Sparkles className="h-4 w-4" />
              Recommend
            </>
          )}
        </Button>
      </form>

      <div className="mt-3 flex flex-wrap gap-2">
        {QUICK_PROMPTS.map((sample) => (
          <button
            key={sample}
            type="button"
            disabled={loading}
            onClick={() => {
              setQuery(sample);
              runRecommendation(sample);
            }}
            className="rounded-full border border-border bg-muted/50 px-3 py-1 text-xs text-muted-foreground transition hover:border-primary/40 hover:text-foreground disabled:opacity-50"
          >
            {sample}
          </button>
        ))}
      </div>

      {error && (
        <div className="mt-4 flex items-center gap-2.5 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {loading && (
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          {[1, 2].map((n) => (
            <div
              key={n}
              className="h-32 animate-pulse rounded-2xl border border-border bg-muted/40 p-4"
            />
          ))}
        </div>
      )}

      {!loading && summary && (
        <div className="mt-5 space-y-4">
          <p className="text-sm font-medium text-foreground">{summary}</p>

          {items.length === 0 ? (
            <p className="rounded-xl border border-dashed border-border bg-muted/30 p-6 text-center text-sm text-muted-foreground">
              No matching assets found. Try broader keywords.
            </p>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {items.map((item, idx) => {
                const id = String(item._id || item.id || idx);
                const price = Number(item.discountPrice ?? item.price ?? 0);
                return (
                  <article
                    key={id}
                    className="flex flex-col justify-between rounded-2xl border border-border bg-background p-4"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-bold text-foreground">
                          {item.title || "Digital Asset"}
                        </h3>
                        <span className="shrink-0 font-mono text-xs font-semibold text-primary">
                          ${price.toFixed(2)}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {item.category || "Asset"}
                      </p>
                      <p className="mt-2 text-xs text-foreground/85">{item.reason}</p>
                    </div>

                    <div className="mt-4 flex justify-end">
                      <Link href={`/catalog/${encodeURIComponent(id)}`}>
                        <Button variant="secondary" className="h-8 px-3 text-xs">
                          View Asset
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </Button>
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
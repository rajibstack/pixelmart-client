"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/Button";

export function SearchBar({
  initialValue = "",
  placeholder = "Search by product name, creator, software, or asset type...",
  buttonText = "Search",
  onSubmitSearch,
  className = "",
}) {
  const [query, setQuery] = useState(initialValue);
  const router = useRouter();

  function handleSubmit(e) {
    e.preventDefault();
    const trimmed = query.trim();
    if (onSubmitSearch) {
      onSubmitSearch(trimmed);
      return;
    }
    router.push(trimmed ? `/catalog?q=${encodeURIComponent(trimmed)}` : "/catalog");
  }

  return (
    <form
      onSubmit={handleSubmit}
      className={`flex w-full items-center gap-2 rounded-2xl border border-slate-200 bg-white p-1.5 shadow-sm transition focus-within:border-slate-400 focus-within:ring-2 focus-within:ring-slate-100 ${className}`}
    >
      <div className="relative flex-1">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={placeholder}
          className="w-full bg-transparent py-2.5 pl-10 pr-3 text-sm text-slate-900 placeholder:text-slate-400 outline-none"
        />
      </div>
      <Button type="submit" variant="primary" className="h-10 rounded-xl px-5">
        {buttonText}
      </Button>
    </form>
  );
}
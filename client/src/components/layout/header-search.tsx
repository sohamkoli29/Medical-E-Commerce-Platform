"use client";

import { Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { cn } from "@/lib/utils";

/** Submits to the listing page. On the listing page itself, its own search box updates as you type. */
export function HeaderSearch({ className, autoFocus = false }: { className?: string; autoFocus?: boolean }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  return (
    <form
      role="search"
      className={cn("relative", className)}
      onSubmit={(e) => {
        e.preventDefault();
        const term = q.trim();
        router.push(term ? `/medicines?q=${encodeURIComponent(term)}` : "/medicines");
      }}
    >
      <label htmlFor="header-search" className="sr-only">
        Search medicines
      </label>
      <Search className="pointer-events-none absolute top-1/2 left-3.5 size-5 -translate-y-1/2 text-ink-soft" aria-hidden />
      <input
        id="header-search"
        type="search"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Search by medicine, brand or symptom"
        autoFocus={autoFocus}
        enterKeyHint="search"
        className="h-12 w-full rounded-pill border border-input bg-card pr-4 pl-11 text-body text-ink placeholder:text-ink-soft/80 focus-visible:border-chemist focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-chemist/20"
      />
    </form>
  );
}

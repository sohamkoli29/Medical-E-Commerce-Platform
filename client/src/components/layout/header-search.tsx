"use client";

import { Search, X } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { cn } from "@/lib/utils";

/**
 * The one search box. On the listing page it filters as you type (debounced 350 ms)
 * and keeps the other filters; anywhere else Enter takes you to the results.
 */
export function HeaderSearch({ className, id = "site-search" }: { className?: string; id?: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const onListing = pathname === "/medicines";
  const urlQ = onListing ? (params.get("q") ?? "") : "";
  const [q, setQ] = useState(urlQ);
  const debounced = useDebouncedValue(q.trim(), 350);
  const lastPushed = useRef(urlQ);

  // Follow the URL when it changes from elsewhere (chip click, back button).
  const [prevUrlQ, setPrevUrlQ] = useState(urlQ);
  if (urlQ !== prevUrlQ) {
    setPrevUrlQ(urlQ);
    setQ(urlQ);
  }

  useEffect(() => {
    lastPushed.current = urlQ;
  }, [urlQ]);

  // Push only once typing has settled (debounced caught up with the box), so a URL change
  // from elsewhere never gets overwritten by a stale debounced value.
  useEffect(() => {
    if (!onListing || debounced !== q.trim() || debounced === lastPushed.current) return;
    lastPushed.current = debounced;
    const next = new URLSearchParams(params);
    if (debounced) next.set("q", debounced);
    else next.delete("q");
    next.delete("page");
    router.replace(next.size ? `/medicines?${next}` : "/medicines", { scroll: false });
  }, [debounced, q, onListing, params, router]);

  return (
    <form
      role="search"
      className={cn("relative", className)}
      onSubmit={(e) => {
        e.preventDefault();
        const term = q.trim();
        lastPushed.current = term;
        router.push(term ? `/medicines?q=${encodeURIComponent(term)}` : "/medicines");
      }}
    >
      <label htmlFor={id} className="sr-only">Search medicines</label>
      <Search className="pointer-events-none absolute top-1/2 left-3.5 size-5 -translate-y-1/2 text-ink-soft" aria-hidden />
      <input
        id={id}
        type="search"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Search for medicines, brands and health products"
        enterKeyHint="search"
        autoComplete="off"
        className="h-11 w-full rounded-md border border-foil-deep bg-muted/60 pr-11 pl-11 text-body text-ink placeholder:text-ink-soft focus-visible:border-chemist focus-visible:bg-card focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-chemist/15 [&::-webkit-search-cancel-button]:hidden"
      />
      {q && (
        <button
          type="button"
          onClick={() => setQ("")}
          className="tap absolute top-1/2 right-0 grid -translate-y-1/2 place-items-center text-ink-soft hover:text-ink"
          aria-label="Clear search"
        >
          <X className="size-4" aria-hidden />
        </button>
      )}
    </form>
  );
}

/** Static stand-in while search params load (keeps layout stable). */
export function HeaderSearchFallback({ className }: { className?: string }) {
  return <div className={cn("h-11 rounded-md border border-foil-deep bg-muted/60", className)} aria-hidden />;
}

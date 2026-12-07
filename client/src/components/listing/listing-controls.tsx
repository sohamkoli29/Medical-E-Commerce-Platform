"use client";

import { Search, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { listingHref } from "@/lib/listing-params";
import { cn } from "@/lib/utils";
import { SORT_OPTIONS, type Category, type MedicineQuery, type SortValue } from "@/types/medicine";

interface Props {
  query: MedicineQuery & { sort: SortValue };
  categories: Category[];
}

export function ListingControls({ query, categories }: Props) {
  const router = useRouter();
  const [term, setTerm] = useState(query.q ?? "");
  const debounced = useDebouncedValue(term.trim(), 350);
  const lastPushed = useRef(query.q ?? "");

  // Search as you type: push a new URL once typing pauses. Changing the search resets to page 1.
  useEffect(() => {
    if (debounced === lastPushed.current) return;
    lastPushed.current = debounced;
    router.replace(listingHref({ ...query, q: debounced || undefined, page: 1 }), { scroll: false });
  }, [debounced, query, router]);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <label htmlFor="listing-search" className="sr-only">
            Search medicines
          </label>
          <Search className="pointer-events-none absolute top-1/2 left-3.5 size-5 -translate-y-1/2 text-ink-soft" aria-hidden />
          <input
            id="listing-search"
            type="search"
            value={term}
            onChange={(e) => setTerm(e.target.value)}
            placeholder="Search by medicine, brand or symptom"
            enterKeyHint="search"
            className="h-12 w-full rounded-pill border border-input bg-card pr-12 pl-11 text-body placeholder:text-ink-soft/80 focus-visible:border-chemist focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-chemist/20 [&::-webkit-search-cancel-button]:hidden"
          />
          {term && (
            <button
              type="button"
              onClick={() => setTerm("")}
              className="tap absolute top-1/2 right-0.5 grid -translate-y-1/2 place-items-center rounded-pill text-ink-soft hover:text-ink"
              aria-label="Clear search"
            >
              <X className="size-5" aria-hidden />
            </button>
          )}
        </div>

        <div className="flex items-center gap-2">
          <label htmlFor="listing-sort" className="shrink-0 text-sm font-bold">
            Sort by
          </label>
          <select
            id="listing-sort"
            value={query.sort}
            onChange={(e) =>
              router.replace(listingHref({ ...query, sort: e.target.value as SortValue, page: 1 }), { scroll: false })
            }
            className="h-12 w-full rounded-lg border border-input bg-card px-3 text-body focus-visible:border-chemist focus-visible:outline-none sm:w-auto"
          >
            {SORT_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Category chips scroll sideways inside their own row on small screens; the page never does. */}
      <nav aria-label="Filter by category" className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
        <ul className="flex w-max gap-2 pb-1 sm:w-auto sm:flex-wrap">
          {[{ slug: undefined, name: "All" }, ...categories].map((c) => {
            const active = query.category === c.slug;
            return (
              <li key={c.slug ?? "all"}>
                <Link
                  href={listingHref({ ...query, category: c.slug, page: 1 })}
                  scroll={false}
                  replace
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "tap flex items-center rounded-pill border px-4 text-sm font-bold whitespace-nowrap transition-colors",
                    active
                      ? "border-chemist bg-chemist text-white"
                      : "border-input bg-card text-ink hover:border-foil-deep hover:bg-muted",
                  )}
                >
                  {c.name}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}

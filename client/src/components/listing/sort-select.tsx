"use client";

import { useRouter } from "next/navigation";
import { listingHref } from "@/lib/listing-params";
import { SORT_OPTIONS, type MedicineQuery, type SortValue } from "@/types/medicine";

export function SortSelect({ query }: { query: MedicineQuery & { sort: SortValue } }) {
  const router = useRouter();
  return (
    <div className="flex items-center gap-2">
      <label htmlFor="listing-sort" className="shrink-0 text-sm text-ink-soft">Sort by</label>
      <select
        id="listing-sort"
        value={query.sort}
        onChange={(e) => router.replace(listingHref({ ...query, sort: e.target.value as SortValue, page: 1 }), { scroll: false })}
        className="h-11 rounded-md border border-foil-deep bg-card px-3 text-sm font-semibold focus-visible:border-chemist focus-visible:outline-none"
      >
        {SORT_OPTIONS.map((o) => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
    </div>
  );
}

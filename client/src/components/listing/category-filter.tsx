import Link from "next/link";
import { listingHref } from "@/lib/listing-params";
import { cn } from "@/lib/utils";
import type { Category, MedicineQuery } from "@/types/medicine";

const all = { slug: undefined, name: "All medicines", medicineCount: undefined };

/** Desktop: sidebar list with counts. */
export function CategorySidebar({ query, categories }: { query: MedicineQuery; categories: Category[] }) {
  const total = categories.reduce((n, c) => n + c.medicineCount, 0);
  return (
    <aside className="hidden self-start rounded-label bg-card p-4 shadow-[0_1px_2px_rgb(24_33_47/0.06)] lg:sticky lg:top-36 lg:block" aria-label="Filters">
      <h2 className="mb-2 text-sm font-bold tracking-wide text-ink-soft">Category</h2>
      <ul className="flex flex-col">
        {[{ ...all, medicineCount: total }, ...categories].map((c) => {
          const active = query.category === c.slug;
          return (
            <li key={c.slug ?? "all"}>
              <Link
                href={listingHref({ ...query, category: c.slug, page: 1 })}
                scroll={false}
                replace
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex min-h-11 items-center justify-between gap-2 rounded-md px-2 text-sm",
                  active ? "bg-chemist-tint font-semibold text-chemist-deep" : "text-ink hover:bg-muted",
                )}
              >
                <span className="flex items-center gap-2.5">
                  <span className={cn("grid size-4 place-items-center rounded-pill border", active ? "border-chemist" : "border-foil-deep")} aria-hidden>
                    {active && <span className="size-2 rounded-pill bg-chemist" />}
                  </span>
                  {c.name}
                </span>
                <span className="text-xs text-ink-soft tabular-nums">{c.medicineCount}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </aside>
  );
}

/** Phones and tablets: a sideways-scrolling chip row. */
export function CategoryChips({ query, categories }: { query: MedicineQuery; categories: Category[] }) {
  return (
    <nav aria-label="Filter by category" className="no-scrollbar -mx-4 overflow-x-auto px-4 sm:-mx-6 sm:px-6 lg:hidden">
      <ul className="flex w-max gap-2">
        {[all, ...categories].map((c) => {
          const active = query.category === c.slug;
          return (
            <li key={c.slug ?? "all"}>
              <Link
                href={listingHref({ ...query, category: c.slug, page: 1 })}
                scroll={false}
                replace
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex h-11 items-center rounded-pill border px-4 text-sm whitespace-nowrap",
                  active ? "border-chemist bg-chemist-tint font-semibold text-chemist-deep" : "border-foil-deep bg-card text-ink",
                )}
              >
                {c.slug ? c.name : "All"}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

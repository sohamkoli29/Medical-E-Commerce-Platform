import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { listingHref } from "@/lib/listing-params";
import { cn } from "@/lib/utils";
import type { MedicineQuery } from "@/types/medicine";

function pageWindow(current: number, total: number): (number | "gap")[] {
  const pages = new Set([1, total, current - 1, current, current + 1].filter((p) => p >= 1 && p <= total));
  const sorted = [...pages].sort((a, b) => a - b);
  const out: (number | "gap")[] = [];
  sorted.forEach((p, i) => {
    const prev = sorted[i - 1];
    if (prev !== undefined && p - prev > 1) out.push("gap");
    out.push(p);
  });
  return out;
}

export function Pagination({ query, page, totalPages }: { query: MedicineQuery; page: number; totalPages: number }) {
  if (totalPages <= 1) return null;
  const linkClass = "tap flex items-center justify-center gap-1 rounded-md border border-foil-deep bg-card px-3 text-sm font-semibold hover:bg-muted";

  return (
    <nav aria-label="Pages" className="flex items-center justify-between gap-2 sm:justify-center">
      {page > 1 ? (
        <Link href={listingHref({ ...query, page: page - 1 })} className={linkClass} rel="prev">
          <ChevronLeft className="size-4" aria-hidden /> Previous
        </Link>
      ) : (
        <span className={cn(linkClass, "pointer-events-none opacity-40")} aria-hidden>
          <ChevronLeft className="size-4" /> Previous
        </span>
      )}

      <p className="text-sm text-ink-soft sm:hidden">
        Page {page} of {totalPages}
      </p>
      <ul className="hidden items-center gap-1 sm:flex">
        {pageWindow(page, totalPages).map((p, i) =>
          p === "gap" ? (
            <li key={`gap-${i}`} className="px-1 text-ink-soft" aria-hidden>
              …
            </li>
          ) : (
            <li key={p}>
              <Link
                href={listingHref({ ...query, page: p })}
                aria-current={p === page ? "page" : undefined}
                aria-label={`Page ${p}`}
                className={cn(
                  "tap grid place-items-center rounded-md text-sm font-semibold",
                  p === page ? "bg-chemist text-white" : "bg-card hover:bg-muted",
                )}
              >
                {p}
              </Link>
            </li>
          ),
        )}
      </ul>

      {page < totalPages ? (
        <Link href={listingHref({ ...query, page: page + 1 })} className={linkClass} rel="next">
          Next <ChevronRight className="size-4" aria-hidden />
        </Link>
      ) : (
        <span className={cn(linkClass, "pointer-events-none opacity-40")} aria-hidden>
          Next <ChevronRight className="size-4" />
        </span>
      )}
    </nav>
  );
}

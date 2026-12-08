import { SearchX } from "lucide-react";
import Link from "next/link";
import { MedicineGrid } from "@/components/medicine/medicine-grid";
import { Button } from "@/components/ui/button";
import { getMedicines } from "@/lib/catalog";
import type { MedicineQuery } from "@/types/medicine";
import { Pagination } from "./pagination";

export async function ListingResults({ query }: { query: MedicineQuery }) {
  const { items, meta } = await getMedicines(query);

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-label bg-card px-6 py-12 text-center" role="status">
        <SearchX className="size-10 text-ink-soft" aria-hidden />
        <p className="text-lg font-bold">{query.q ? `No results for "${query.q}"` : "No medicines in this category yet"}</p>
        <p className="max-w-sm text-sm text-ink-soft">Check the spelling, or search by the generic name, such as paracetamol or cetirizine.</p>
        <Button asChild variant="secondary">
          <Link href="/medicines">Browse all medicines</Link>
        </Button>
      </div>
    );
  }

  const from = (meta.page - 1) * meta.limit + 1;
  const to = from + items.length - 1;

  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-ink-soft" role="status">
        Showing {from}–{to} of {meta.total} {meta.total === 1 ? "product" : "products"}
        {query.q && <> for &ldquo;<span className="font-semibold text-ink">{query.q}</span>&rdquo;</>}
      </p>
      <MedicineGrid medicines={items} />
      <Pagination query={query} page={meta.page} totalPages={meta.totalPages} />
    </div>
  );
}

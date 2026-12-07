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
      <div className="flex flex-col items-start gap-4 rounded-label border border-dashed border-foil-deep bg-card p-6 sm:p-8" role="status">
        <SearchX className="size-8 text-ink-soft" aria-hidden />
        <div className="flex flex-col gap-1">
          <p className="font-display text-xl font-bold">
            {query.q ? `Nothing matches "${query.q}"` : "No medicines in this category yet"}
          </p>
          <p className="text-ink-soft">Try a generic name such as paracetamol, or browse all medicines.</p>
        </div>
        <Button asChild variant="outline">
          <Link href="/medicines">Browse all medicines</Link>
        </Button>
      </div>
    );
  }

  const from = (meta.page - 1) * meta.limit + 1;
  const to = from + items.length - 1;

  return (
    <div className="flex flex-col gap-6">
      <p className="text-sm text-ink-soft" role="status">
        Showing {from}–{to} of {meta.total} {meta.total === 1 ? "medicine" : "medicines"}
      </p>
      <MedicineGrid medicines={items} priorityCount={4} />
      <Pagination query={query} page={meta.page} totalPages={meta.totalPages} />
    </div>
  );
}

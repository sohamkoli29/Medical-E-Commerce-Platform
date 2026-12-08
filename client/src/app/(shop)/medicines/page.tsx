import { ChevronRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { CategoryChips, CategorySidebar } from "@/components/listing/category-filter";
import { ListingResults } from "@/components/listing/listing-results";
import { SortSelect } from "@/components/listing/sort-select";
import { MedicineGridSkeleton } from "@/components/medicine/medicine-grid";
import { getCategories } from "@/lib/catalog";
import { parseListingParams } from "@/lib/listing-params";

interface Props {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const query = parseListingParams(await searchParams);
  const categories = await getCategories().catch(() => []);
  const category = categories.find((c) => c.slug === query.category);
  if (query.q) return { title: `Results for "${query.q}"` };
  return { title: category ? category.name : "All medicines" };
}

export default async function MedicinesPage({ searchParams }: Props) {
  const query = parseListingParams(await searchParams);
  const categories = await getCategories().catch(() => []);
  const category = categories.find((c) => c.slug === query.category);
  const title = query.q ? "Search results" : (category?.name ?? "All medicines");

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-col gap-4 px-4 pt-4 sm:px-6 lg:px-8 lg:pt-6">
      <nav aria-label="Breadcrumb" className="text-xs text-ink-soft">
        <ol className="flex flex-wrap items-center gap-1">
          <li><Link href="/" className="hover:text-chemist">Home</Link></li>
          <ChevronRight className="size-3.5" aria-hidden />
          <li><Link href="/medicines" className="hover:text-chemist">Medicines</Link></li>
          {category && (
            <>
              <ChevronRight className="size-3.5" aria-hidden />
              <li aria-current="page">{category.name}</li>
            </>
          )}
        </ol>
      </nav>

      <div className="grid gap-5 lg:grid-cols-[15rem_minmax(0,1fr)]">
        <CategorySidebar query={query} categories={categories} />
        <div className="flex min-w-0 flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-label bg-card px-4 py-2 shadow-[0_1px_2px_rgb(24_33_47/0.06)]">
            <h1 className="text-display-sm font-bold">{title}</h1>
            <SortSelect query={query} />
          </div>
          <CategoryChips query={query} categories={categories} />
          {/* A new key per query makes React show the skeleton while the next results load. */}
          <Suspense key={JSON.stringify(query)} fallback={<MedicineGridSkeleton count={8} />}>
            <ListingResults query={query} />
          </Suspense>
        </div>
      </div>
    </main>
  );
}

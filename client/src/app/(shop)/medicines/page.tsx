import type { Metadata } from "next";
import { Suspense } from "react";
import { ListingControls } from "@/components/listing/listing-controls";
import { ListingResults } from "@/components/listing/listing-results";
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

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 pt-8 sm:px-6 lg:px-8 lg:pt-12">
      <h1 className="text-display font-bold">{category?.name ?? "All medicines"}</h1>
      <ListingControls query={query} categories={categories} />
      {/* A new key per query makes React show the skeleton while the next results load. */}
      <Suspense key={JSON.stringify(query)} fallback={<MedicineGridSkeleton count={8} />}>
        <ListingResults query={query} />
      </Suspense>
    </main>
  );
}

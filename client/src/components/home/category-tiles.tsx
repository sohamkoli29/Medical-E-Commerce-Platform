import Link from "next/link";
import { ProductImage } from "@/components/medicine/product-image";
import type { Category, MedicineCard } from "@/types/medicine";

const tints: Record<string, string> = {
  "pain-relief": "bg-[#fdeee9]",
  "cold-and-flu": "bg-[#e9f1fd]",
  "digestive-care": "bg-[#e7f6ef]",
  "vitamins-and-supplements": "bg-[#fff3dc]",
  "skin-care": "bg-[#f3ecfb]",
  "diabetes-care": "bg-[#e5f5f6]",
};

/** "Shop by category": each tile shows a real product from that category. */
export function CategoryTiles({ categories, covers }: { categories: Category[]; covers: Record<string, MedicineCard | undefined> }) {
  return (
    <section aria-labelledby="shop-by-category" className="rounded-label bg-card p-4 shadow-[0_1px_2px_rgb(24_33_47/0.06)] sm:p-5">
      <h2 id="shop-by-category" className="mb-4 text-display-sm font-bold">Shop by category</h2>
      <ul className="grid grid-cols-3 gap-3 md:grid-cols-6">
        {categories.map((c) => {
          const cover = covers[c.slug];
          return (
            <li key={c.slug}>
              <Link href={`/medicines?category=${c.slug}`} className="group flex flex-col gap-2 text-center">
                <span className={`relative block aspect-square overflow-hidden rounded-label ${tints[c.slug] ?? "bg-muted"}`}>
                  {cover && (
                    <span className="absolute inset-[10%] transition-transform duration-200 group-hover:scale-105">
                      <ProductImage name={cover.name} strength={cover.strength} imageUrl={cover.imageUrl} brand={cover.brand} dosageForm={cover.dosageForm} />
                    </span>
                  )}
                </span>
                <span className="text-xs leading-tight font-semibold text-ink group-hover:text-chemist sm:text-sm">{c.name}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

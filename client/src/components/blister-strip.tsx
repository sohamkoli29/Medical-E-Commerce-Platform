import { Bone, Citrus, Droplet, Soup, Sun, Thermometer, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import type { Category } from "@/types/medicine";

const icons: Record<string, LucideIcon> = {
  "pain-relief": Bone,
  "cold-and-flu": Thermometer,
  "digestive-care": Soup,
  "vitamins-and-supplements": Citrus,
  "skin-care": Sun,
  "diabetes-care": Droplet,
};

/**
 * The signature element: categories as pockets pressed into a foil blister strip.
 * 2 × 3 on phones, 3 × 2 on tablets, a single row of 6 on desktop.
 */
export function BlisterStrip({ categories, className }: { categories: Category[]; className?: string }) {
  return (
    <nav aria-label="Shop by category" className={className}>
      <ul
        className={cn(
          "foil grid grid-cols-2 gap-2 rounded-sheet p-2.5 shadow-[inset_0_1px_0_#fff,0_1px_2px_rgb(19_35_63/0.08)] sm:grid-cols-3 sm:gap-3 sm:p-4 lg:grid-cols-6",
        )}
      >
        {categories.map((c) => {
          const Icon = icons[c.slug] ?? Bone;
          return (
            <li key={c.slug}>
              <Link
                href={`/medicines?category=${c.slug}`}
                className="group flex h-full flex-col items-center gap-2 rounded-sheet px-2 py-3 text-center transition-colors hover:bg-white/50"
              >
                <span
                  className="grid size-20 place-items-center rounded-pill bg-white/85 text-chemist shadow-[inset_0_-3px_6px_rgb(19_35_63/0.12),0_2px_4px_rgb(19_35_63/0.10)] ring-1 ring-white transition-transform group-hover:-translate-y-0.5 group-active:translate-y-0.5 sm:size-24"
                  aria-hidden
                >
                  <Icon className="size-8 sm:size-9" strokeWidth={1.75} />
                </span>
                <span className="font-display text-[0.95rem] leading-tight font-semibold text-ink">{c.name}</span>
                <span className="text-xs text-ink-soft">
                  {c.medicineCount} {c.medicineCount === 1 ? "product" : "products"}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

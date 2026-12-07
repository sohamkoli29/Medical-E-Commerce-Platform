import { Bone, Citrus, Droplet, Soup, Sun, Thermometer, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export interface BlisterCategory {
  name: string;
  slug: string;
}

const icons: Record<string, LucideIcon> = {
  "pain-relief": Bone,
  "cold-and-flu": Thermometer,
  "digestive-care": Soup,
  "vitamins-and-supplements": Citrus,
  "skin-care": Sun,
  "diabetes-care": Droplet,
};

/**
 * The signature element: categories as pockets in a foil blister strip.
 * 2 × 3 on phones, 3 × 2 on tablets, one row of 6 on desktop.
 * In Phase 3 each pocket becomes a link to /medicines?category=slug.
 */
export function BlisterStrip({ categories, className }: { categories: BlisterCategory[]; className?: string }) {
  return (
    <ul
      aria-label="Shop by category"
      className={cn(
        "foil grid grid-cols-2 gap-3 rounded-sheet p-3 shadow-[inset_0_1px_0_#fff,0_1px_2px_rgb(19_35_63/0.08)] sm:grid-cols-3 sm:gap-4 sm:p-4 lg:grid-cols-6",
        className,
      )}
    >
      {categories.map((c) => {
        const Icon = icons[c.slug] ?? Bone;
        return (
          <li key={c.slug}>
            <div className="group flex flex-col items-center gap-2 rounded-sheet px-2 py-3 text-center">
              <span
                className="grid size-20 place-items-center rounded-pill bg-white/80 text-chemist shadow-[inset_0_-3px_6px_rgb(19_35_63/0.12),0_2px_4px_rgb(19_35_63/0.10)] ring-1 ring-white sm:size-24"
                aria-hidden
              >
                <Icon className="size-8 sm:size-9" strokeWidth={1.75} />
              </span>
              <span className="font-display text-[0.95rem] leading-tight font-semibold text-ink">{c.name}</span>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

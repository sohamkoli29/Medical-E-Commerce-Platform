import { FileUp } from "lucide-react";
import Link from "next/link";
import type { Category } from "@/types/medicine";

/** The second header row: department links, like the category bar on 1mg or PharmEasy. */
export function CategoryNav({ categories }: { categories: Category[] }) {
  return (
    <nav aria-label="Categories" className="border-t border-foil">
      <div className="no-scrollbar mx-auto flex w-full max-w-7xl items-center gap-1 overflow-x-auto px-4 sm:px-6 lg:px-8">
        <Link href="/medicines" className="flex min-h-11 shrink-0 items-center px-3 text-sm font-semibold text-ink hover:text-chemist">
          All medicines
        </Link>
        {categories.map((c) => (
          <Link
            key={c.slug}
            href={`/medicines?category=${c.slug}`}
            className="flex min-h-11 shrink-0 items-center px-3 text-sm whitespace-nowrap text-ink hover:text-chemist"
          >
            {c.name}
          </Link>
        ))}
        <span className="ml-auto flex min-h-11 shrink-0 items-center gap-1.5 pl-3 text-sm whitespace-nowrap text-ink-soft" title="Coming soon">
          <FileUp className="size-4" aria-hidden /> Upload prescription
          <span className="rounded bg-calamine px-1.5 py-0.5 text-[0.6875rem] font-bold text-offer">Soon</span>
        </span>
      </div>
    </nav>
  );
}

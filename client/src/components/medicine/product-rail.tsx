"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { useRef } from "react";
import type { MedicineCard as MedicineCardType } from "@/types/medicine";
import { MedicineCard } from "./medicine-card";

/** Horizontally scrolling product row with "See all" and arrow buttons (desktop). */
export function ProductRail({ title, href, medicines }: { title: string; href?: string; medicines: MedicineCardType[] }) {
  const scroller = useRef<HTMLUListElement>(null);
  const scroll = (dir: 1 | -1) => scroller.current?.scrollBy({ left: dir * scroller.current.clientWidth * 0.8, behavior: "smooth" });

  if (medicines.length === 0) return null;
  return (
    <section aria-label={title} className="rounded-label bg-card p-4 shadow-[0_1px_2px_rgb(24_33_47/0.06)] sm:p-5">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="text-display-sm font-bold">{title}</h2>
        <div className="flex shrink-0 items-center gap-1">
          {href && (
            <Link href={href} className="tap mr-1 flex items-center px-2 text-sm font-semibold whitespace-nowrap text-chemist hover:underline">
              See all
            </Link>
          )}
          <button type="button" onClick={() => scroll(-1)} className="tap hidden place-items-center rounded-pill border border-foil hover:bg-muted md:grid" aria-label={`Scroll ${title} left`}>
            <ChevronLeft className="size-5" aria-hidden />
          </button>
          <button type="button" onClick={() => scroll(1)} className="tap hidden place-items-center rounded-pill border border-foil hover:bg-muted md:grid" aria-label={`Scroll ${title} right`}>
            <ChevronRight className="size-5" aria-hidden />
          </button>
        </div>
      </div>
      <ul ref={scroller} className="no-scrollbar -mx-1 flex snap-x snap-mandatory gap-3 overflow-x-auto px-1 pb-1">
        {medicines.map((m) => (
          <li key={m.id} className="w-[46%] shrink-0 snap-start sm:w-[30%] md:w-[23%] lg:w-[18.5%]">
            <MedicineCard medicine={m} />
          </li>
        ))}
      </ul>
    </section>
  );
}

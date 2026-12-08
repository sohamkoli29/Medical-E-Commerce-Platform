"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { ProductImage } from "@/components/medicine/product-image";
import { cn } from "@/lib/utils";
import type { MedicineCard } from "@/types/medicine";

export interface Slide {
  title: string;
  text: string;
  cta: string;
  href: string;
  /** Tailwind background classes for the slide */
  tone: string;
  products: MedicineCard[];
}

/**
 * Offer banners. Auto-advances every 6 s, pauses on hover or keyboard focus,
 * and stays still for people who prefer reduced motion.
 */
export function HeroCarousel({ slides }: { slides: Slide[] }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const count = slides.length;
  const go = useCallback((i: number) => setIndex(((i % count) + count) % count), [count]);

  useEffect(() => {
    if (paused || count < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => setIndex((i) => (i + 1) % count), 6000);
    return () => clearInterval(id);
  }, [paused, count]);

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Offers"
      className="relative overflow-hidden rounded-sheet"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="flex transition-transform duration-500 ease-out motion-reduce:transition-none" style={{ transform: `translateX(-${index * 100}%)` }}>
        {slides.map((s, i) => (
          <div
            key={s.title}
            className={cn("relative flex min-h-56 w-full shrink-0 items-center overflow-hidden sm:min-h-64", s.tone)}
            role="group"
            aria-roledescription="slide"
            aria-label={`${i + 1} of ${count}`}
            aria-hidden={i !== index}
            inert={i !== index}
          >
            <div className="relative z-10 flex max-w-[60%] flex-col items-start gap-2 p-5 sm:max-w-[55%] sm:gap-3 sm:p-8">
              <h2 className="text-xl leading-tight font-extrabold text-ink sm:text-3xl">{s.title}</h2>
              <p className="text-sm text-ink/80 sm:text-base">{s.text}</p>
              <Link href={s.href} className="tap mt-1 inline-flex items-center rounded-md bg-ink px-4 text-sm font-semibold text-white hover:bg-ink/90">
                {s.cta}
              </Link>
            </div>
            <div className="pointer-events-none absolute inset-y-0 right-0 flex w-[48%] items-end justify-end sm:w-[45%]" aria-hidden>
              {s.products.slice(0, 3).map((p, j) => (
                <div
                  key={p.id}
                  className={cn("absolute aspect-[6/5]", ["right-[30%] bottom-[18%] w-[62%]", "right-[2%] bottom-[6%] w-[66%]", "right-[44%] bottom-[2%] w-[52%] hidden sm:block"][j])}
                >
                  <ProductImage name={p.name} strength={p.strength} imageUrl={p.imageUrl} brand={p.brand} dosageForm={p.dosageForm} />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {count > 1 && (
        <>
          <button type="button" onClick={() => go(index - 1)} className="tap absolute right-14 bottom-3 z-20 hidden place-items-center rounded-pill bg-card/90 shadow md:grid" aria-label="Previous offer">
            <ChevronLeft className="size-5" aria-hidden />
          </button>
          <button type="button" onClick={() => go(index + 1)} className="tap absolute right-2 bottom-3 z-20 hidden place-items-center rounded-pill bg-card/90 shadow md:grid" aria-label="Next offer">
            <ChevronRight className="size-5" aria-hidden />
          </button>
          <div className="absolute bottom-0 left-1/2 z-20 flex -translate-x-1/2">
            {slides.map((s, i) => (
              <button key={s.title} type="button" onClick={() => go(i)} className="grid size-11 place-items-center" aria-label={`Show offer ${i + 1}`} aria-current={i === index}>
                <span className={cn("h-1.5 rounded-pill transition-all", i === index ? "w-5 bg-ink" : "w-1.5 bg-ink/30")} />
              </button>
            ))}
          </div>
        </>
      )}
    </section>
  );
}

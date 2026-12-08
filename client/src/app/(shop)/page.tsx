import { CategoryTiles } from "@/components/home/category-tiles";
import { HeroCarousel, type Slide } from "@/components/home/hero-carousel";
import { QuickActions } from "@/components/home/quick-actions";
import { ProductRail } from "@/components/medicine/product-rail";
import { getBestsellers, getCategories, getFeatured, getMedicines } from "@/lib/catalog";
import type { MedicineCard } from "@/types/medicine";

// ISR: rebuilt in the background at most every 5 minutes (or at once after an admin edit).
export const revalidate = 300;

const byCategory = (slug: string) => getMedicines({ category: slug }).then((r) => r.items).catch((): MedicineCard[] => []);

export default async function HomePage() {
  // Each block degrades on its own: if one request fails, the rest of the page still renders.
  const [categories, bestsellers, featured, vitamins, pain, cold] = await Promise.all([
    getCategories().catch(() => []),
    getBestsellers(12).catch(() => []),
    getFeatured(12).catch(() => []),
    byCategory("vitamins-and-supplements"),
    byCategory("pain-relief"),
    byCategory("cold-and-flu"),
  ]);

  const covers: Record<string, MedicineCard | undefined> = {};
  await Promise.all(
    categories.map(async (c) => {
      const items = await byCategory(c.slug);
      covers[c.slug] = items.find((m) => !m.requiresPrescription) ?? items[0];
    }),
  );

  const slides: Slide[] = [
    {
      title: "Everyday medicines, delivered",
      text: "Free delivery on every order. Pay cash when it arrives.",
      cta: "Shop medicines",
      href: "/medicines",
      tone: "bg-gradient-to-r from-[#dcecfb] to-[#c4dff8]",
      products: featured.slice(0, 3),
    },
    {
      title: "Stock up on daily vitamins",
      text: "Vitamin C, D3, zinc and multivitamins with full composition listed.",
      cta: "Shop vitamins",
      href: "/medicines?category=vitamins-and-supplements",
      tone: "bg-gradient-to-r from-[#fff1d4] to-[#ffe0a8]",
      products: vitamins.slice(0, 3),
    },
    {
      title: "Cold and allergy season?",
      text: "Antihistamines, nasal drops and cough relief in one place.",
      cta: "Shop cold & flu",
      href: "/medicines?category=cold-and-flu",
      tone: "bg-gradient-to-r from-[#e2f4ec] to-[#c6ead9]",
      products: cold.slice(0, 3),
    },
  ].filter((s) => s.products.length > 0);

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-col gap-4 px-4 pt-4 sm:gap-5 sm:px-6 lg:px-8 lg:pt-6">
      <h1 className="sr-only">Dawa pharmacy: order medicines online</h1>
      <div className="grid gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        {slides.length > 0 && <HeroCarousel slides={slides} />}
        <QuickActions />
      </div>

      {categories.length > 0 && <CategoryTiles categories={categories} covers={covers} />}
      <ProductRail title="Bestsellers" href="/medicines" medicines={bestsellers} />
      <ProductRail title="Essentials to keep at home" href="/medicines" medicines={featured} />
      <ProductRail title="Vitamins & supplements" href="/medicines?category=vitamins-and-supplements" medicines={vitamins} />
      <ProductRail title="Pain relief" href="/medicines?category=pain-relief" medicines={pain} />

      {categories.length === 0 && bestsellers.length === 0 && (
        <p className="rounded-label border border-foil bg-card p-6 text-ink-soft" role="status">
          The catalogue isn&apos;t available right now. Make sure the API is running, then refresh.
        </p>
      )}
    </main>
  );
}

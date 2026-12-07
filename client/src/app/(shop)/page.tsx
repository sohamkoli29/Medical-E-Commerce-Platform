import { ClipboardCheck, FileText, PackageCheck, Wallet } from "lucide-react";
import { BlisterStrip } from "@/components/blister-strip";
import { HeaderSearch } from "@/components/layout/header-search";
import { MedicineGrid } from "@/components/medicine/medicine-grid";
import { SectionHeading } from "@/components/section-heading";
import { getBestsellers, getCategories, getFeatured } from "@/lib/catalog";

// ISR: rebuild in the background at most every 5 minutes.
export const revalidate = 300;

const assurances = [
  { icon: FileText, title: "Full composition listed", text: "Every product shows its ingredients, strength and form." },
  { icon: ClipboardCheck, title: "Prescription items flagged", text: "Rx medicines are marked before you add them." },
  { icon: PackageCheck, title: "Stock checked at checkout", text: "You only pay for what we can actually send." },
  { icon: Wallet, title: "Pay on delivery", text: "No card needed to place an order." },
];

export default async function HomePage() {
  // Each block degrades on its own: if one request fails, the rest of the page still renders.
  const [categories, bestsellers, featuredAll] = await Promise.all([
    getCategories().catch(() => []),
    getBestsellers(4).catch(() => []),
    getFeatured(12).catch(() => []),
  ]);
  // Don't repeat bestsellers in the featured row.
  const shown = new Set(bestsellers.map((m) => m.id));
  const featured = featuredAll.filter((m) => !shown.has(m.id)).slice(0, 4);

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-14 px-4 pt-8 sm:px-6 lg:gap-20 lg:px-8 lg:pt-14">
      <section className="flex flex-col gap-8" aria-labelledby="hero-title">
        <div className="flex max-w-2xl flex-col gap-4">
          <h1 id="hero-title" className="text-display font-bold sm:text-display-lg">
            Your neighbourhood chemist, online
          </h1>
          <p className="max-w-xl text-ink-soft">
            Everyday medicines, vitamins and first-aid essentials, with the composition and strength printed on every
            product.
          </p>
          <HeaderSearch className="max-w-xl md:hidden" />
        </div>
        {categories.length > 0 && <BlisterStrip categories={categories} />}
      </section>

      {bestsellers.length > 0 && (
        <section aria-label="Bestsellers">
          <SectionHeading title="Bestsellers" href="/medicines" linkLabel="Shop all" />
          <MedicineGrid medicines={bestsellers} />
        </section>
      )}

      <section aria-label="How we sell medicines" className="border-y border-foil py-8">
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {assurances.map(({ icon: Icon, title, text }) => (
            <li key={title} className="flex gap-3">
              <Icon className="mt-0.5 size-6 shrink-0 text-chemist" aria-hidden />
              <div>
                <p className="font-bold">{title}</p>
                <p className="text-sm text-ink-soft">{text}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      {featured.length > 0 && (
        <section aria-label="Featured">
          <SectionHeading title="Worth keeping at home" href="/medicines" linkLabel="Shop all" />
          <MedicineGrid medicines={featured} />
        </section>
      )}

      {categories.length === 0 && bestsellers.length === 0 && (
        <p className="rounded-label border border-foil bg-card p-6 text-ink-soft" role="status">
          The catalogue isn&apos;t available right now. Make sure the API is running, then refresh.
        </p>
      )}
    </main>
  );
}

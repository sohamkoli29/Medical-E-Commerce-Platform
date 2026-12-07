import { ChevronRight, Stethoscope } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { dosageFormLabel } from "@/components/medicine/dosage-form";
import { MedicineGrid } from "@/components/medicine/medicine-grid";
import { Price } from "@/components/medicine/price";
import { ProductPurchase } from "@/components/medicine/product-purchase";
import { RxBadge } from "@/components/medicine/rx-badge";
import { getMedicine, getMedicineSlugs } from "@/lib/catalog";

// ISR: known products are pre-rendered at build; new ones render on first visit and are cached.
export const revalidate = 300;
export const dynamicParams = true;

export async function generateStaticParams() {
  const slugs = await getMedicineSlugs();
  return slugs.map((slug) => ({ slug }));
}

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const medicine = await getMedicine((await params).slug);
  if (!medicine) return { title: "Medicine not found" };
  return {
    title: medicine.name,
    description: `${medicine.name} (${medicine.strength}) by ${medicine.brand}. ${medicine.composition}.`,
  };
}

export default async function MedicinePage({ params }: Props) {
  const medicine = await getMedicine((await params).slug);
  if (!medicine) notFound();

  const facts = [
    { label: "Composition", value: medicine.composition },
    { label: "Strength", value: medicine.strength },
    { label: "Form", value: dosageFormLabel[medicine.dosageForm] },
    { label: "Brand", value: medicine.brand },
    { label: "Category", value: medicine.category.name },
  ];

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-14 px-4 pt-6 sm:px-6 lg:px-8 lg:pt-10">
      <nav aria-label="Breadcrumb" className="text-sm">
        <ol className="flex flex-wrap items-center gap-1 text-ink-soft">
          <li>
            <Link href="/medicines" className="hover:text-chemist">Medicines</Link>
          </li>
          <ChevronRight className="size-4" aria-hidden />
          <li>
            <Link href={`/medicines?category=${medicine.category.slug}`} className="hover:text-chemist">
              {medicine.category.name}
            </Link>
          </li>
        </ol>
      </nav>

      <div className="-mt-8 grid gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-14">
        <div className="foil relative aspect-square w-full self-start overflow-hidden rounded-sheet border border-foil lg:sticky lg:top-24">
          <Image src={medicine.imageUrl} alt="" fill priority sizes="(min-width: 1024px) 40vw, 100vw" className="object-contain p-10" />
          {medicine.requiresPrescription && <RxBadge className="absolute top-4 left-4 px-3 py-1 text-sm" />}
        </div>

        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-2">
            <p className="text-ink-soft">{medicine.brand}</p>
            <h1 className="text-display-sm font-bold sm:text-display">{medicine.name}</h1>
            {/* The strength is what a buyer checks first, so it gets the label treatment. */}
            <p className="mt-2 flex flex-wrap items-baseline gap-x-3">
              <span className="font-display text-display font-bold text-chemist">{medicine.strength}</span>
              <span className="text-ink-soft">{dosageFormLabel[medicine.dosageForm]}</span>
            </p>
          </div>

          {medicine.requiresPrescription && (
            <div className="rounded-label border border-rx/30 bg-rx-tint p-4" role="note">
              <p className="font-bold text-rx">Prescription required</p>
              <p className="mt-1 text-sm text-ink">
                You&apos;ll need a valid prescription from a registered doctor for this medicine. Prescription upload
                at checkout is coming soon.
              </p>
            </div>
          )}

          <div className="flex flex-col gap-4 border-y border-foil py-5">
            <div>
              <Price price={medicine.price} mrp={medicine.mrp} size="lg" />
              <p className="text-sm text-ink-soft">Inclusive of all taxes</p>
            </div>
            <ProductPurchase medicine={medicine} />
          </div>

          <section aria-labelledby="about" className="flex flex-col gap-2">
            <h2 id="about" className="text-xl font-bold">About this medicine</h2>
            <p className="max-w-prose">{medicine.description}</p>
          </section>

          <section aria-labelledby="details">
            <h2 id="details" className="mb-3 text-xl font-bold">Product details</h2>
            <dl className="divide-y divide-dashed divide-foil-deep rounded-label border border-foil bg-card">
              {facts.map((f) => (
                <div key={f.label} className="grid gap-1 px-4 py-3 sm:grid-cols-[9rem_1fr] sm:gap-4">
                  <dt className="font-bold">{f.label}</dt>
                  <dd className="text-ink">{f.value}</dd>
                </div>
              ))}
            </dl>
          </section>

          <p className="flex gap-3 rounded-label bg-chemist-tint p-4 text-sm text-ink">
            <Stethoscope className="size-5 shrink-0 text-chemist" aria-hidden />
            Read the label before use. Talk to a doctor or pharmacist if you are pregnant, breastfeeding, taking other
            medicines, or if symptoms are severe or don&apos;t improve.
          </p>
        </div>
      </div>

      {medicine.related.length > 0 && (
        <section aria-labelledby="related">
          <h2 id="related" className="mb-4 text-display-sm font-bold sm:mb-6">
            More in {medicine.category.name}
          </h2>
          <MedicineGrid medicines={medicine.related} />
        </section>
      )}
    </main>
  );
}

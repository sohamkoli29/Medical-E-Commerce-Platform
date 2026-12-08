import { ChevronRight, Info, Stethoscope } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { dosageFormLabel } from "@/components/medicine/dosage-form";
import { packSize } from "@/components/medicine/pack-size";
import { ProductImage } from "@/components/medicine/product-image";
import { ProductPurchase } from "@/components/medicine/product-purchase";
import { ProductRail } from "@/components/medicine/product-rail";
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

const card = "rounded-label bg-card p-4 shadow-[0_1px_2px_rgb(24_33_47/0.06)] sm:p-5";

export default async function MedicinePage({ params }: Props) {
  const medicine = await getMedicine((await params).slug);
  if (!medicine) notFound();

  const facts = [
    { label: "Composition", value: medicine.composition },
    { label: "Strength", value: medicine.strength },
    { label: "Dosage form", value: dosageFormLabel[medicine.dosageForm] },
    { label: "Pack size", value: packSize(medicine.dosageForm, medicine.strength) },
    { label: "Manufacturer", value: medicine.brand },
    { label: "Prescription", value: medicine.requiresPrescription ? "Required" : "Not required" },
  ];

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-col gap-4 px-4 pt-4 sm:px-6 lg:px-8 lg:pt-6">
      <nav aria-label="Breadcrumb" className="text-xs text-ink-soft">
        <ol className="flex flex-wrap items-center gap-1">
          <li><Link href="/" className="hover:text-chemist">Home</Link></li>
          <ChevronRight className="size-3.5" aria-hidden />
          <li><Link href={`/medicines?category=${medicine.category.slug}`} className="hover:text-chemist">{medicine.category.name}</Link></li>
          <ChevronRight className="size-3.5" aria-hidden />
          <li aria-current="page" className="max-w-[16rem] truncate">{medicine.name}</li>
        </ol>
      </nav>

      <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)_20rem]">
        <div className={`${card} self-start md:sticky md:top-36`}>
          <div className="relative mx-auto aspect-[6/5] w-full max-w-md">
            <ProductImage
              name={medicine.name}
              strength={medicine.strength}
              imageUrl={medicine.imageUrl}
              brand={medicine.brand}
              dosageForm={medicine.dosageForm}
              rx={medicine.requiresPrescription}
            />
          </div>
        </div>

        <div className="flex min-w-0 flex-col gap-4">
          <section className={card}>
            <Link href={`/medicines?q=${encodeURIComponent(medicine.brand)}`} className="-my-3 inline-flex min-h-11 items-center text-sm font-semibold text-chemist hover:underline">
              {medicine.brand}
            </Link>
            <h1 className="mt-1 text-display font-bold">{medicine.name}</h1>
            <p className="mt-1 text-sm text-ink-soft">{packSize(medicine.dosageForm, medicine.strength)}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {medicine.requiresPrescription && <RxBadge />}
              <span className="inline-flex items-center rounded bg-muted px-2 py-0.5 text-xs text-ink">
                Contains: <span className="ml-1 font-semibold">{medicine.composition}</span>
              </span>
            </div>
            {medicine.requiresPrescription && (
              <p className="mt-4 flex gap-2 rounded-md bg-rx-tint p-3 text-sm text-ink" role="note">
                <Info className="mt-0.5 size-4 shrink-0 text-rx" aria-hidden />
                You&apos;ll need a valid prescription from a registered doctor for this medicine. Prescription upload at
                checkout is coming soon.
              </p>
            )}
          </section>

          {/* On phones and tablets the buy box sits here, right under the name. */}
          <div className="lg:hidden">
            <ProductPurchase medicine={medicine} />
          </div>

          <section aria-labelledby="intro" className={card}>
            <h2 id="intro" className="mb-2 text-lg font-bold">Product introduction</h2>
            <p className="max-w-prose text-ink">{medicine.description}</p>
          </section>

          <section aria-labelledby="details" className={card}>
            <h2 id="details" className="mb-3 text-lg font-bold">Product details</h2>
            <dl className="overflow-hidden rounded-md border border-foil">
              {facts.map((f, i) => (
                <div key={f.label} className={`grid gap-1 px-3 py-2.5 text-sm sm:grid-cols-[9rem_1fr] sm:gap-4 ${i % 2 ? "bg-card" : "bg-muted/50"}`}>
                  <dt className="font-semibold text-ink-soft">{f.label}</dt>
                  <dd className="text-ink">{f.value}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section aria-labelledby="safety" className={card}>
            <h2 id="safety" className="mb-2 flex items-center gap-2 text-lg font-bold">
              <Stethoscope className="size-5 text-chemist" aria-hidden /> Safety advice
            </h2>
            <ul className="flex list-disc flex-col gap-1.5 pl-5 text-sm text-ink">
              <li>Read the label and follow the directions on the pack.</li>
              <li>Talk to a doctor or pharmacist first if you are pregnant, breastfeeding or taking other medicines.</li>
              <li>See a doctor if symptoms are severe, last more than a few days or keep coming back.</li>
              <li>Keep out of the reach of children.</li>
            </ul>
          </section>
        </div>

        <div className="hidden lg:sticky lg:top-36 lg:block lg:self-start">
          <ProductPurchase medicine={medicine} />
        </div>
      </div>

      <ProductRail title={`More in ${medicine.category.name}`} href={`/medicines?category=${medicine.category.slug}`} medicines={medicine.related} />
    </main>
  );
}

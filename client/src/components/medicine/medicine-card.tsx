import Image from "next/image";
import Link from "next/link";
import type { MedicineCard as MedicineCardType } from "@/types/medicine";
import { AddToCartButton } from "./add-to-cart-button";
import { dosageFormLabel } from "./dosage-form";
import { Price } from "./price";
import { RxBadge } from "./rx-badge";

/**
 * A dispensing label: product art on foil at the top, then the facts a chemist
 * would print — name, strength and form, price.
 */
export function MedicineCard({ medicine, priority = false }: { medicine: MedicineCardType; priority?: boolean }) {
  const lowStock = medicine.stock > 0 && medicine.stock < 10;
  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-label border border-foil bg-card transition-[border-color,box-shadow] hover:border-foil-deep hover:shadow-[0_10px_24px_-16px_rgb(19_35_63/0.4)]">
      <div className="foil relative aspect-[4/3] border-b border-foil">
        <Image
          src={medicine.imageUrl}
          alt=""
          fill
          sizes="(min-width: 1024px) 22vw, (min-width: 640px) 30vw, 46vw"
          className="object-contain p-3"
          priority={priority}
        />
        {medicine.requiresPrescription && <RxBadge compact className="absolute top-2 left-2" />}
      </div>

      <div className="flex flex-1 flex-col gap-2 p-3 sm:p-4">
        <p className="text-xs text-ink-soft sm:text-sm">{medicine.category.name}</p>
        <h3 className="font-sans text-[0.95rem] leading-snug font-bold text-ink sm:text-base">
          {/* Stretched link: the whole card opens the product, the Add button stays separate. */}
          <Link href={`/medicines/${medicine.slug}`} className="after:absolute after:inset-0 after:content-['']">
            {medicine.name}
          </Link>
        </h3>
        <p className="text-sm text-ink-soft">
          {medicine.strength} <span aria-hidden>/</span> {dosageFormLabel[medicine.dosageForm]}
        </p>
        <div className="mt-auto flex flex-col gap-2.5 pt-1">
          <Price price={medicine.price} mrp={medicine.mrp} />
          {lowStock && <p className="text-xs font-bold text-rx">Only {medicine.stock} left</p>}
          <AddToCartButton medicine={medicine} className="relative z-10" />
        </div>
      </div>
    </article>
  );
}

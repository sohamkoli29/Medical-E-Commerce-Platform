import Link from "next/link";
import type { MedicineCard as MedicineCardType } from "@/types/medicine";
import { AddToCartButton } from "./add-to-cart-button";
import { packSize } from "./pack-size";
import { Price } from "./price";
import { ProductImage } from "./product-image";
import { RxBadge } from "./rx-badge";

/** Marketplace product tile: pack shot, name, pack size, MRP and discount, price, Add. */
export function MedicineCard({ medicine }: { medicine: MedicineCardType }) {
  const lowStock = medicine.stock > 0 && medicine.stock < 10;
  return (
    <article className="group relative flex h-full flex-col rounded-label border border-foil bg-card p-3 transition-shadow hover:shadow-[0_6px_18px_-8px_rgb(24_33_47/0.25)]">
      <div className="relative mb-2 aspect-[6/5]">
        <ProductImage
          name={medicine.name}
          strength={medicine.strength}
          imageUrl={medicine.imageUrl}
          brand={medicine.brand}
          dosageForm={medicine.dosageForm}
          rx={medicine.requiresPrescription}
          className="transition-transform duration-200 group-hover:scale-[1.03]"
        />
        {medicine.requiresPrescription && <RxBadge compact className="absolute top-0 left-0" />}
      </div>

      <h3 className="line-clamp-2 min-h-[2.6em] text-sm leading-snug font-semibold text-ink">
        {/* Stretched link: the whole card opens the product; the Add button stays separate. */}
        <Link href={`/medicines/${medicine.slug}`} className="after:absolute after:inset-0 after:rounded-label after:content-[''] group-hover:text-chemist">
          {medicine.name}
        </Link>
      </h3>
      <p className="mt-0.5 text-xs text-ink-soft">{packSize(medicine.dosageForm, medicine.strength)}</p>

      <div className="mt-auto flex flex-col gap-2 pt-2">
        <Price price={medicine.price} mrp={medicine.mrp} />
        {lowStock && <p className="text-xs font-semibold text-offer">Only {medicine.stock} left</p>}
        <AddToCartButton medicine={medicine} className="relative z-10" />
      </div>
    </article>
  );
}

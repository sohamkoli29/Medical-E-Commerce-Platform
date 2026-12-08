import { cn } from "@/lib/utils";
import type { DosageForm } from "@/types/medicine";
import { PackShot } from "./pack-shot";

interface Props {
  name: string;
  strength: string;
  imageUrl: string;
  brand?: string;
  dosageForm?: DosageForm;
  rx?: boolean;
  className?: string;
}

/**
 * Product art. An admin-supplied https:// photo is shown as-is; otherwise a generated
 * pack shot carrying the product's own name and strength.
 */
export function ProductImage({ name, strength, imageUrl, brand, dosageForm, rx, className }: Props) {
  if (imageUrl.startsWith("https://")) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- admin photos can come from any host
      <img src={imageUrl} alt={name} loading="lazy" className={cn("h-full w-full object-contain", className)} />
    );
  }
  return (
    <PackShot name={name} strength={strength} brand={brand} form={dosageForm} imageUrl={imageUrl} rx={rx} className={className} />
  );
}

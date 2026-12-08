import type { DosageForm } from "@/types/medicine";

/** Shopper-facing pack description, e.g. "strip of 10 tablets", "bottle of 100 ml". */
export function packSize(form: DosageForm, strength: string) {
  const volume = strength.match(/(\d+\s?(ml|g))\b/i)?.[1];
  switch (form) {
    case "TABLET":
      return "strip of 10 tablets";
    case "CAPSULE":
      return "strip of 10 capsules";
    case "SYRUP":
      return volume ? `bottle of ${volume}` : "bottle";
    case "OINTMENT":
      return volume ? `${/ml/i.test(volume) ? "bottle" : "tube"} of ${volume}` : "tube";
    case "DROPS":
      return volume ? `bottle of ${volume}` : "dropper bottle";
  }
}

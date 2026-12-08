import type { MedicineCard as MedicineCardType } from "@/types/medicine";
import { MedicineCard } from "./medicine-card";

export function MedicineGrid({ medicines, columns = "default" }: { medicines: MedicineCardType[]; columns?: "default" | "wide" }) {
  return (
    <ul className={columns === "wide" ? "grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5" : "grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4"}>
      {medicines.map((m) => (
        <li key={m.id}>
          <MedicineCard medicine={m} />
        </li>
      ))}
    </ul>
  );
}

export function MedicineGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4" aria-hidden>
      {Array.from({ length: count }, (_, i) => (
        <li key={i} className="flex flex-col gap-2 rounded-label border border-foil bg-card p-3">
          <div className="aspect-[6/5] animate-pulse rounded-md bg-muted" />
          <div className="h-4 w-4/5 animate-pulse rounded bg-muted" />
          <div className="h-3 w-1/2 animate-pulse rounded bg-muted" />
          <div className="mt-2 h-5 w-2/5 animate-pulse rounded bg-muted" />
          <div className="h-11 animate-pulse rounded-md bg-muted" />
        </li>
      ))}
    </ul>
  );
}

import type { MedicineCard as MedicineCardType } from "@/types/medicine";
import { MedicineCard } from "./medicine-card";

export function MedicineGrid({ medicines, priorityCount = 0 }: { medicines: MedicineCardType[]; priorityCount?: number }) {
  return (
    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
      {medicines.map((m, i) => (
        <li key={m.id}>
          <MedicineCard medicine={m} priority={i < priorityCount} />
        </li>
      ))}
    </ul>
  );
}

export function MedicineGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4" aria-hidden>
      {Array.from({ length: count }, (_, i) => (
        <li key={i} className="overflow-hidden rounded-label border border-foil bg-card">
          <div className="aspect-[4/3] animate-pulse bg-muted" />
          <div className="flex flex-col gap-2.5 p-3 sm:p-4">
            <div className="h-3 w-1/3 animate-pulse rounded bg-muted" />
            <div className="h-4 w-4/5 animate-pulse rounded bg-muted" />
            <div className="h-3 w-1/2 animate-pulse rounded bg-muted" />
            <div className="mt-2 h-5 w-2/5 animate-pulse rounded bg-muted" />
            <div className="h-11 animate-pulse rounded-lg bg-muted" />
          </div>
        </li>
      ))}
    </ul>
  );
}

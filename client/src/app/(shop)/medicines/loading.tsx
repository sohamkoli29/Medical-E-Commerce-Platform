import { MedicineGridSkeleton } from "@/components/medicine/medicine-grid";

export default function Loading() {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 pt-8 sm:px-6 lg:px-8 lg:pt-12" aria-busy>
      <div className="h-11 w-64 animate-pulse rounded-lg bg-muted" />
      <div className="h-12 animate-pulse rounded-pill bg-muted" />
      <MedicineGridSkeleton count={8} />
    </main>
  );
}

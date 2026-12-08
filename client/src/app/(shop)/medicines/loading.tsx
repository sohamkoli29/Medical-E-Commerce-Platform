import { MedicineGridSkeleton } from "@/components/medicine/medicine-grid";

export default function Loading() {
  return (
    <main className="mx-auto grid w-full max-w-7xl gap-5 px-4 pt-10 sm:px-6 lg:grid-cols-[15rem_minmax(0,1fr)] lg:px-8" aria-busy>
      <div className="hidden h-80 animate-pulse rounded-label bg-card lg:block" />
      <div className="flex flex-col gap-4">
        <div className="h-14 animate-pulse rounded-label bg-card" />
        <MedicineGridSkeleton count={8} />
      </div>
    </main>
  );
}

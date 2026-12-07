"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useAdminMedicine } from "@/hooks/use-admin";
import { MedicineForm } from "./medicine-form";

export function EditMedicine({ id }: { id: string }) {
  const { data, isPending, isError } = useAdminMedicine(id);
  if (isPending) return <div className="h-96 animate-pulse rounded-label bg-muted" aria-busy />;
  if (isError || !data) {
    return (
      <div className="flex flex-col items-start gap-3">
        <h1 className="text-display-sm font-bold">Medicine not found</h1>
        <Button asChild variant="outline"><Link href="/admin/medicines">Back to medicines</Link></Button>
      </div>
    );
  }
  // key: remount the form if a different medicine loads, so default values reset.
  return <MedicineForm key={data.id} medicine={data} />;
}

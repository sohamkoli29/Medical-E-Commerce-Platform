import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminMedicines } from "@/components/admin/admin-medicines";

export const metadata: Metadata = { title: "Medicines" };

export default function AdminMedicinesPage() {
  return (
    <Suspense fallback={<div className="h-96 animate-pulse rounded-label bg-muted" />}>
      <AdminMedicines />
    </Suspense>
  );
}

import type { Metadata } from "next";
import { MedicineForm } from "@/components/admin/medicine-form";

export const metadata: Metadata = { title: "Add medicine" };

export default function NewMedicinePage() {
  return <MedicineForm />;
}

import type { Metadata } from "next";
import { MedicineHistoryView } from "@/components/account/medicine-history";

export const metadata: Metadata = { title: "Medicine history" };

export default function HistoryPage() {
  return <MedicineHistoryView />;
}

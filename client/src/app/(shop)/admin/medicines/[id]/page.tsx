import type { Metadata } from "next";
import { EditMedicine } from "@/components/admin/edit-medicine";

export const metadata: Metadata = { title: "Edit medicine" };

export default async function EditMedicinePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <EditMedicine id={id} />;
}

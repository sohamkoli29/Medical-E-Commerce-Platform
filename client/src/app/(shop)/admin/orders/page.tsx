import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminOrders } from "@/components/admin/admin-orders";

export const metadata: Metadata = { title: "Orders" };

export default function AdminOrdersPage() {
  return (
    <Suspense fallback={<div className="h-96 animate-pulse rounded-label bg-muted" />}>
      <AdminOrders />
    </Suspense>
  );
}

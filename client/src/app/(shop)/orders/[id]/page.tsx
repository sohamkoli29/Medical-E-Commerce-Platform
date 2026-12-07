import type { Metadata } from "next";
import { OrderDetail } from "@/components/orders/order-detail";

export const metadata: Metadata = { title: "Order details" };

interface Props {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ placed?: string }>;
}

// Protected by src/proxy.ts; the API only returns orders that belong to the signed-in user.
export default async function OrderPage({ params, searchParams }: Props) {
  const [{ id }, { placed }] = await Promise.all([params, searchParams]);
  return (
    <main className="mx-auto w-full max-w-6xl px-4 pt-8 sm:px-6 lg:px-8 lg:pt-12">
      <OrderDetail id={id} justPlaced={placed === "1"} />
    </main>
  );
}

"use client";

import { useQuery } from "@tanstack/react-query";
import { CircleCheck, LoaderCircle, RotateCcw } from "lucide-react";
import Link from "next/link";
import { ProductImage } from "@/components/medicine/product-image";
import { formatAddress } from "@/components/address/address-form";
import { RxBadge } from "@/components/medicine/rx-badge";
import { Button } from "@/components/ui/button";
import { useReorder } from "@/hooks/use-account";
import { api, ApiClientError } from "@/lib/api";
import { formatPrice } from "@/lib/utils";
import type { Order } from "@/types/order";
import { StatusPill, StatusTracker } from "./order-status";

export function shortOrderId(id: string) {
  return id.slice(-8).toUpperCase();
}

export function OrderDetail({ id, justPlaced }: { id: string; justPlaced: boolean }) {
  const { data: order, error, isPending } = useQuery({
    queryKey: ["orders", id],
    queryFn: () => api<Order>(`/orders/${id}`),
  });
  const reorder = useReorder();

  if (isPending) {
    return (
      <p className="flex items-center gap-2 text-ink-soft" role="status">
        <LoaderCircle className="size-5 animate-spin" aria-hidden /> Loading your order…
      </p>
    );
  }

  if (error || !order) {
    const notFound = error instanceof ApiClientError && error.status === 404;
    return (
      <div className="flex flex-col items-start gap-4 py-8">
        <h1 className="text-display font-bold">{notFound ? "Order not found" : "Couldn't load this order"}</h1>
        <p className="text-ink-soft">
          {notFound ? "It may belong to another account." : "Check your connection and refresh the page."}
        </p>
        <Button asChild variant="outline">
          <Link href="/account">Go to your account</Link>
        </Button>
      </div>
    );
  }

  const placed = new Date(order.createdAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });
  const hasRx = order.items.some((i) => i.medicine.requiresPrescription);

  return (
    <div className="flex flex-col gap-6">
      {justPlaced && (
        <div className="flex items-start gap-3 rounded-label border border-chemist/30 bg-chemist-tint p-4" role="status">
          <CircleCheck className="mt-0.5 size-6 shrink-0 text-chemist" aria-hidden />
          <div>
            <p className="font-display text-xl font-bold">Order placed</p>
            <p className="text-ink">
              Thanks, {order.shippingAddress.fullName.split(" ")[0]}. We&apos;ve reserved your medicines and will deliver to{" "}
              {order.shippingAddress.city}.
            </p>
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-display-sm font-bold sm:text-display">Order #{shortOrderId(order.id)}</h1>
          <p className="text-ink-soft">Placed on {placed}</p>
        </div>
        <StatusPill status={order.status} />
      </div>

      <div className="rounded-label border border-foil bg-card p-4 sm:p-5">
        <StatusTracker status={order.status} />
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start">
        <section aria-labelledby="items" className="rounded-label border border-foil bg-card">
          <h2 id="items" className="border-b border-foil px-4 py-3 text-lg font-bold sm:px-5">
            Items
          </h2>
          <ul className="divide-y divide-foil">
            {order.items.map((i) => (
              <li key={i.id} className="flex gap-3 px-4 py-3 sm:px-5">
                <div className="relative size-16 shrink-0 rounded-md border border-foil bg-card p-1">
                  <ProductImage name={i.medicine.name} strength={i.medicine.strength} imageUrl={i.medicine.imageUrl} />
                </div>
                <div className="flex min-w-0 flex-1 justify-between gap-3">
                  <div className="min-w-0">
                    <Link href={`/medicines/${i.medicine.slug}`} className="font-bold hover:text-chemist">
                      {i.medicine.name}
                    </Link>
                    <p className="text-sm text-ink-soft">
                      {i.quantity} × {formatPrice(i.priceAtPurchase)}
                    </p>
                    {i.medicine.requiresPrescription && <RxBadge className="mt-1" />}
                  </div>
                  <span className="shrink-0 font-bold tabular-nums">{formatPrice(i.priceAtPurchase * i.quantity)}</span>
                </div>
              </li>
            ))}
          </ul>
          <div className="flex items-baseline justify-between border-t border-dashed border-foil-deep px-4 py-4 sm:px-5">
            <span className="font-bold">Total</span>
            <span className="font-display text-2xl font-bold tabular-nums">{formatPrice(order.totalAmount)}</span>
          </div>
        </section>

        <aside className="flex flex-col gap-4">
          <section aria-labelledby="ship" className="rounded-label border border-foil bg-card p-4 sm:p-5">
            <h2 id="ship" className="mb-2 text-lg font-bold">Delivering to</h2>
            <p className="font-bold">{order.shippingAddress.fullName}</p>
            <p>{formatAddress(order.shippingAddress)}</p>
            <p className="text-ink-soft">{order.shippingAddress.phone}</p>
          </section>
          {hasRx && (
            <p className="rounded-label bg-rx-tint p-4 text-sm">
              This order includes prescription medicines. Keep your prescription ready for the delivery partner.
            </p>
          )}
          <Button variant="secondary" disabled={reorder.isPending} onClick={() => reorder.mutate(order.id)}>
            {reorder.isPending ? <LoaderCircle className="animate-spin" aria-hidden /> : <RotateCcw aria-hidden />}
            Reorder these items
          </Button>
          <Button asChild variant="outline">
            <Link href="/account/history">See all orders</Link>
          </Button>
        </aside>
      </div>
    </div>
  );
}

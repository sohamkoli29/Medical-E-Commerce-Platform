"use client";

import { useMutation } from "@tanstack/react-query";
import { Banknote, LoaderCircle, Lock, Plus, Smartphone } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { toast } from "sonner";
import { AddressForm, formatAddress } from "@/components/address/address-form";
import { RxCartNotice } from "@/components/cart/cart-lines";
import { Button } from "@/components/ui/button";
import { useAddresses } from "@/hooks/use-addresses";
import { useMe } from "@/hooks/use-auth";
import { useHydrated } from "@/hooks/use-hydrated";
import { api, ApiClientError } from "@/lib/api";
import { cn, formatPrice } from "@/lib/utils";
import { selectCount, selectSubtotal, useCart, type CartLine } from "@/store/cart";
import type { Order, PaymentMethod } from "@/types/order";

const PAYMENT_OPTIONS: { value: PaymentMethod; label: string; hint: string; icon: typeof Banknote }[] = [
  { value: "COD", label: "Cash on delivery", hint: "Pay when your order arrives", icon: Banknote },
  { value: "UPI_DEMO", label: "UPI (demo)", hint: "Simulated payment, approved instantly", icon: Smartphone },
];

function Step({ n, title, children }: { n: number; title: string; children: ReactNode }) {
  return (
    <section aria-labelledby={`step-${n}`} className="rounded-label border border-foil bg-card p-4 sm:p-5">
      <h2 id={`step-${n}`} className="mb-4 flex items-center gap-3 text-xl font-bold">
        <span className="grid size-8 place-items-center rounded-pill bg-ink font-sans text-sm text-white" aria-hidden>
          {n}
        </span>
        {title}
      </h2>
      {children}
    </section>
  );
}

const radioCard = (selected: boolean) =>
  cn(
    "flex cursor-pointer gap-3 rounded-label border p-4 transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-chemist",
    selected ? "border-chemist bg-chemist-tint/60" : "border-input hover:border-foil-deep",
  );

export function CheckoutView() {
  const router = useRouter();
  const hydrated = useHydrated();
  const { data: me } = useMe();
  const lines = useCart((s) => s.lines);
  const count = useCart(selectCount);
  const subtotal = useCart(selectSubtotal);
  const addresses = useAddresses(Boolean(me));

  const [chosenAddress, setChosenAddress] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [payment, setPayment] = useState<PaymentMethod>("COD");

  const list = addresses.data ?? [];
  const addressId = chosenAddress ?? list.find((a) => a.isDefault)?.id ?? list[0]?.id ?? null;
  const showForm = adding || (addresses.isSuccess && list.length === 0);

  const placeOrder = useMutation({
    mutationFn: () =>
      api<Order>("/orders", {
        method: "POST",
        body: {
          addressId,
          paymentMethod: payment,
          items: lines.map((l) => ({ medicineId: l.medicineId, quantity: l.qty })),
        },
      }),
    onSuccess: (order) => {
      useCart.getState().clear();
      router.replace(`/orders/${order.id}?placed=1`);
    },
    onError: async (err) => {
      toast.error(err instanceof ApiClientError ? err.message : "Couldn't place the order. Try again.");
      // Stock changed under us: refresh the cart with current stock and prices.
      if (err instanceof ApiClientError && err.status === 409) {
        try {
          useCart.getState().replace(await api<CartLine[]>("/cart"));
        } catch {
          /* keep the local cart */
        }
      }
    },
  });

  if (!hydrated) return <div className="h-64 animate-pulse rounded-label bg-muted" aria-busy />;

  if (lines.length === 0 && !placeOrder.isSuccess) {
    return (
      <div className="flex flex-col items-start gap-4 py-8">
        <h1 className="text-display font-bold">Nothing to check out</h1>
        <p className="text-ink-soft">Your cart is empty. Add medicines first.</p>
        <Button asChild>
          <Link href="/medicines">Browse medicines</Link>
        </Button>
      </div>
    );
  }

  const canPlace = Boolean(addressId) && !showForm && !placeOrder.isPending;

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-display font-bold">Checkout</h1>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start">
        <div className="flex flex-col gap-4">
          <Step n={1} title="Delivery address">
            {addresses.isPending ? (
              <div className="h-24 animate-pulse rounded-label bg-muted" />
            ) : addresses.isError ? (
              <p className="text-rx">Couldn&apos;t load your addresses. Refresh to try again.</p>
            ) : showForm ? (
              <AddressForm
                defaultName={me?.name}
                onSaved={(a) => {
                  setChosenAddress(a.id);
                  setAdding(false);
                  toast.success("Address saved");
                }}
                onCancel={list.length > 0 ? () => setAdding(false) : undefined}
              />
            ) : (
              <fieldset className="flex flex-col gap-3">
                <legend className="sr-only">Choose a delivery address</legend>
                {list.map((a) => (
                  <label key={a.id} className={radioCard(addressId === a.id)}>
                    <input
                      type="radio"
                      name="address"
                      value={a.id}
                      checked={addressId === a.id}
                      onChange={() => setChosenAddress(a.id)}
                      className="mt-1 size-5 shrink-0 accent-chemist"
                    />
                    <span className="flex min-w-0 flex-col">
                      <span className="font-bold">
                        {a.fullName}
                        {a.isDefault && <span className="ml-2 text-sm font-normal text-ink-soft">Default</span>}
                      </span>
                      <span className="text-sm text-ink">{formatAddress(a)}</span>
                      <span className="text-sm text-ink-soft">{a.phone}</span>
                    </span>
                  </label>
                ))}
                <Button variant="outline" className="self-start" onClick={() => setAdding(true)}>
                  <Plus aria-hidden /> Add a new address
                </Button>
              </fieldset>
            )}
          </Step>

          <Step n={2} title="Payment">
            <fieldset className="grid gap-3 sm:grid-cols-2">
              <legend className="sr-only">Choose how to pay</legend>
              {PAYMENT_OPTIONS.map(({ value, label, hint, icon: Icon }) => (
                <label key={value} className={radioCard(payment === value)}>
                  <input
                    type="radio"
                    name="payment"
                    value={value}
                    checked={payment === value}
                    onChange={() => setPayment(value)}
                    className="mt-1 size-5 shrink-0 accent-chemist"
                  />
                  <span className="flex flex-col">
                    <span className="flex items-center gap-2 font-bold">
                      <Icon className="size-4 text-chemist" aria-hidden /> {label}
                    </span>
                    <span className="text-sm text-ink-soft">{hint}</span>
                  </span>
                </label>
              ))}
            </fieldset>
          </Step>

          <Step n={3} title="Review items">
            {lines.some((l) => l.requiresPrescription) && (
              <div className="mb-4">
                <RxCartNotice />
              </div>
            )}
            <ul className="divide-y divide-foil">
              {lines.map((l) => (
                <li key={l.medicineId} className="flex justify-between gap-3 py-2.5">
                  <span className="min-w-0">
                    <span className="font-bold">{l.name}</span>
                    <span className="block text-sm text-ink-soft">
                      {l.qty} × {formatPrice(l.price)}
                    </span>
                  </span>
                  <span className="shrink-0 tabular-nums">{formatPrice(l.price * l.qty)}</span>
                </li>
              ))}
            </ul>
            <Link href="/cart" className="mt-2 inline-flex min-h-11 items-center text-sm font-bold text-chemist hover:underline">
              Change quantities
            </Link>
          </Step>
        </div>

        <aside className="flex flex-col gap-3 rounded-label border border-foil bg-card p-5 lg:sticky lg:top-24" aria-label="Order summary">
          <div className="flex justify-between">
            <span>Items ({count})</span>
            <span className="tabular-nums">{formatPrice(subtotal)}</span>
          </div>
          <div className="flex justify-between">
            <span>Delivery</span>
            <span className="font-bold text-chemist">Free</span>
          </div>
          <div className="flex items-baseline justify-between border-t border-dashed border-foil-deep pt-3">
            <span className="font-bold">To pay</span>
            <span className="font-display text-2xl font-bold tabular-nums">{formatPrice(subtotal)}</span>
          </div>
          <Button size="lg" className="mt-1" disabled={!canPlace} onClick={() => placeOrder.mutate()}>
            {placeOrder.isPending ? <LoaderCircle className="animate-spin" aria-hidden /> : <Lock aria-hidden />}
            {placeOrder.isPending ? "Placing order…" : "Place order"}
          </Button>
          {!addressId && !addresses.isPending && <p className="text-sm text-ink-soft">Add a delivery address to continue.</p>}
          <p className="text-xs text-ink-soft">
            This is a demo store: no money is taken and nothing is shipped. Stock is reserved when you place the order.
          </p>
        </aside>
      </div>
    </div>
  );
}

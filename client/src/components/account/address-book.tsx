"use client";

import { MapPin, Pencil, Plus, Star, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { AddressForm, formatAddress } from "@/components/address/address-form";
import { Button } from "@/components/ui/button";
import { useAddresses, useDeleteAddress, useSaveAddress } from "@/hooks/use-addresses";
import { useMe } from "@/hooks/use-auth";
import { ApiClientError } from "@/lib/api";
import type { Address } from "@/types/order";

type Mode = { kind: "list" } | { kind: "add" } | { kind: "edit"; address: Address };

export function AddressBook() {
  const { data: me } = useMe();
  const { data: addresses, isPending, isError, refetch } = useAddresses();
  const remove = useDeleteAddress();
  const save = useSaveAddress();
  const [mode, setMode] = useState<Mode>({ kind: "list" });
  const [confirmingDelete, setConfirmingDelete] = useState<string | null>(null);

  const done = (msg: string) => {
    setMode({ kind: "list" });
    toast.success(msg);
  };

  if (mode.kind !== "list") {
    return (
      <div className="flex flex-col gap-6">
        <h1 className="text-display-sm font-bold">{mode.kind === "add" ? "Add an address" : "Edit address"}</h1>
        <div className="rounded-label border border-foil bg-card p-4 sm:p-6">
          <AddressForm
            address={mode.kind === "edit" ? mode.address : undefined}
            defaultName={me?.name}
            onSaved={() => done(mode.kind === "add" ? "Address saved" : "Address updated")}
            onCancel={() => setMode({ kind: "list" })}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-display-sm font-bold">Addresses</h1>
        <Button onClick={() => setMode({ kind: "add" })}>
          <Plus aria-hidden /> Add address
        </Button>
      </div>

      {isPending ? (
        <div className="grid gap-4 md:grid-cols-2">
          {[0, 1].map((i) => <div key={i} className="h-40 animate-pulse rounded-label bg-muted" />)}
        </div>
      ) : isError ? (
        <div className="flex flex-col items-start gap-3" role="alert">
          <p className="text-rx">Couldn&apos;t load your addresses.</p>
          <Button variant="outline" onClick={() => void refetch()}>Try again</Button>
        </div>
      ) : addresses.length === 0 ? (
        <div className="flex flex-col items-start gap-3 rounded-label border border-dashed border-foil-deep bg-card p-6">
          <MapPin className="size-8 text-ink-soft" aria-hidden />
          <p className="font-display text-xl font-bold">No saved addresses</p>
          <p className="text-ink-soft">Save one now and checkout will pick it automatically.</p>
          <Button onClick={() => setMode({ kind: "add" })}>
            <Plus aria-hidden /> Add address
          </Button>
        </div>
      ) : (
        <ul className="grid gap-4 md:grid-cols-2">
          {addresses.map((a) => (
            <li key={a.id} className="flex flex-col gap-3 rounded-label border border-foil bg-card p-4 sm:p-5">
              <div className="flex items-start justify-between gap-2">
                <p className="font-bold">{a.fullName}</p>
                {a.isDefault && (
                  <span className="rounded-pill bg-chemist-tint px-2.5 py-0.5 text-sm font-bold text-chemist-deep">Default</span>
                )}
              </div>
              <p>{formatAddress(a)}</p>
              <p className="text-ink-soft">{a.phone}</p>

              {confirmingDelete === a.id ? (
                <div className="mt-auto flex flex-wrap items-center gap-2 rounded-lg bg-rx-tint p-2" role="alert">
                  <span className="px-1 text-sm font-bold">Delete this address?</span>
                  <Button
                    variant="destructive"
                    size="sm"
                    disabled={remove.isPending}
                    onClick={() =>
                      remove.mutate(a.id, {
                        onSuccess: () => {
                          setConfirmingDelete(null);
                          toast.success("Address deleted");
                        },
                        onError: (e) => toast.error(e instanceof ApiClientError ? e.message : "Couldn't delete it"),
                      })
                    }
                  >
                    Delete
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => setConfirmingDelete(null)}>
                    Keep
                  </Button>
                </div>
              ) : (
                <div className="mt-auto flex flex-wrap gap-1 border-t border-dashed border-foil-deep pt-2">
                  <Button variant="ghost" size="sm" onClick={() => setMode({ kind: "edit", address: a })}>
                    <Pencil aria-hidden /> Edit
                  </Button>
                  {!a.isDefault && (
                    <Button
                      variant="ghost"
                      size="sm"
                      disabled={save.isPending}
                      onClick={() =>
                        save.mutate(
                          { id: a.id, values: { ...a, line2: a.line2 ?? "", isDefault: true } },
                          { onSuccess: () => toast.success("Default address changed") },
                        )
                      }
                    >
                      <Star aria-hidden /> Make default
                    </Button>
                  )}
                  <Button variant="ghost" size="sm" className="hover:text-rx" onClick={() => setConfirmingDelete(a.id)}>
                    <Trash2 aria-hidden /> Delete
                  </Button>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
      <p className="text-sm text-ink-soft">Deleting an address doesn&apos;t change past orders; each order keeps its own copy.</p>
    </div>
  );
}

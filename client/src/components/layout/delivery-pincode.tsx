"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { ChevronDown, MapPin, X } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useHydrated } from "@/hooks/use-hydrated";
import { cn } from "@/lib/utils";
import { usePrefs } from "@/store/prefs";

/** "Deliver to 411035": remembered per browser and used to prefill checkout context. */
export function DeliveryPincode({ className }: { className?: string }) {
  const hydrated = useHydrated();
  const pincode = usePrefs((s) => s.pincode);
  const setPincode = usePrefs((s) => s.setPincode);
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState("");
  const valid = /^[1-9]\d{5}$/.test(value);
  const shown = hydrated ? pincode : null;

  return (
    <Dialog.Root
      open={open}
      onOpenChange={(o) => {
        setOpen(o);
        if (o) setValue(pincode ?? "");
      }}
    >
      <Dialog.Trigger
        className={cn("tap flex shrink-0 items-center gap-1.5 rounded-md px-2 text-left hover:bg-muted", className)}
        aria-label={shown ? `Delivering to pincode ${shown}. Change` : "Choose delivery pincode"}
      >
        <MapPin className="size-5 shrink-0 text-chemist" aria-hidden />
        <span className="flex flex-col leading-tight">
          <span className="text-xs text-ink-soft">Deliver to</span>
          <span className="flex items-center gap-0.5 text-sm font-semibold text-ink">
            {shown ?? "Select pincode"} <ChevronDown className="size-3.5" aria-hidden />
          </span>
        </span>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-ink/40" />
        <Dialog.Content className="fixed top-24 left-1/2 z-50 w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 rounded-sheet bg-card p-5 shadow-2xl">
          <div className="mb-4 flex items-start justify-between gap-3">
            <div>
              <Dialog.Title className="text-lg font-bold">Where should we deliver?</Dialog.Title>
              <Dialog.Description className="text-sm text-ink-soft">Enter a 6-digit pincode to see delivery details.</Dialog.Description>
            </div>
            <Dialog.Close className="tap -mt-2 -mr-2 grid place-items-center rounded-md hover:bg-muted" aria-label="Close">
              <X className="size-5" aria-hidden />
            </Dialog.Close>
          </div>
          <form
            className="flex gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              if (!valid) return;
              setPincode(value);
              setOpen(false);
            }}
          >
            <label htmlFor="pincode" className="sr-only">Pincode</label>
            <input
              id="pincode"
              inputMode="numeric"
              maxLength={6}
              autoFocus
              value={value}
              onChange={(e) => setValue(e.target.value.replace(/\D/g, ""))}
              placeholder="e.g. 411035"
              className="h-11 min-w-0 flex-1 rounded-md border border-input px-3 text-body focus-visible:border-chemist focus-visible:outline-none"
            />
            <Button type="submit" disabled={!valid}>Apply</Button>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

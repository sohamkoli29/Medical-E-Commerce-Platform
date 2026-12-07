"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { LoaderCircle } from "lucide-react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { useSaveAddress } from "@/hooks/use-addresses";
import { ApiClientError } from "@/lib/api";
import { addressSchema, INDIAN_STATES, type AddressValues } from "@/lib/validators/address";
import type { Address } from "@/types/order";

interface Props {
  address?: Address;
  defaultName?: string;
  onSaved: (address: Address) => void;
  onCancel?: () => void;
}

/** Add or edit a delivery address. Used at checkout and on the account page. */
export function AddressForm({ address, defaultName = "", onSaved, onCancel }: Props) {
  const save = useSaveAddress();
  const form = useForm<AddressValues>({
    resolver: zodResolver(addressSchema),
    defaultValues: {
      fullName: address?.fullName ?? defaultName,
      phone: address?.phone ?? "",
      line1: address?.line1 ?? "",
      line2: address?.line2 ?? "",
      city: address?.city ?? "",
      state: address?.state ?? "Maharashtra",
      pincode: address?.pincode ?? "",
      isDefault: address?.isDefault ?? false,
    },
  });
  const { errors } = form.formState;

  const onSubmit = form.handleSubmit((values) =>
    save.mutate({ id: address?.id, values }, { onSuccess: (saved) => onSaved(saved) }),
  );

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField label="Full name" error={errors.fullName?.message}>
          {(a) => <Input {...a} autoComplete="name" {...form.register("fullName")} />}
        </FormField>
        <FormField label="Mobile number" error={errors.phone?.message}>
          {(a) => <Input {...a} type="tel" inputMode="numeric" autoComplete="tel-national" maxLength={10} {...form.register("phone")} />}
        </FormField>
      </div>
      <FormField label="House number and street" error={errors.line1?.message}>
        {(a) => <Input {...a} autoComplete="address-line1" {...form.register("line1")} />}
      </FormField>
      <FormField label="Area or landmark (optional)" error={errors.line2?.message}>
        {(a) => <Input {...a} autoComplete="address-line2" {...form.register("line2")} />}
      </FormField>
      <div className="grid gap-4 sm:grid-cols-3">
        <FormField label="City" error={errors.city?.message}>
          {(a) => <Input {...a} autoComplete="address-level2" {...form.register("city")} />}
        </FormField>
        <FormField label="State" error={errors.state?.message}>
          {(a) => (
            <select
              {...a}
              autoComplete="address-level1"
              className="h-12 w-full rounded-lg border border-input bg-card px-3 text-body focus-visible:border-chemist focus-visible:outline-none"
              {...form.register("state")}
            >
              {INDIAN_STATES.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          )}
        </FormField>
        <FormField label="Pincode" error={errors.pincode?.message}>
          {(a) => <Input {...a} inputMode="numeric" autoComplete="postal-code" maxLength={6} {...form.register("pincode")} />}
        </FormField>
      </div>
      <label className="tap flex cursor-pointer items-center gap-3 self-start">
        <input type="checkbox" className="size-5 accent-chemist" {...form.register("isDefault")} />
        Use as my default address
      </label>

      {save.error && (
        <p role="alert" className="text-sm text-rx">
          {save.error instanceof ApiClientError ? save.error.message : "Couldn't save the address. Try again."}
        </p>
      )}

      <div className="flex flex-wrap gap-3">
        <Button type="submit" disabled={save.isPending}>
          {save.isPending && <LoaderCircle className="animate-spin" aria-hidden />}
          {address ? "Save changes" : "Save address"}
        </Button>
        {onCancel && (
          <Button type="button" variant="ghost" onClick={onCancel}>
            Cancel
          </Button>
        )}
      </div>
    </form>
  );
}

export function formatAddress(a: Pick<Address, "line1" | "line2" | "city" | "state" | "pincode">) {
  return [a.line1, a.line2, `${a.city}, ${a.state} ${a.pincode}`].filter(Boolean).join(", ");
}

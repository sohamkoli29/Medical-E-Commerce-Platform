"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type { AddressValues } from "@/lib/validators/address";
import type { Address } from "@/types/order";

export const addressesKey = ["addresses"] as const;

export function useAddresses(enabled = true) {
  return useQuery({ queryKey: addressesKey, queryFn: () => api<Address[]>("/users/me/addresses"), enabled });
}

export function useSaveAddress() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, values }: { id?: string; values: AddressValues }) =>
      id
        ? api<Address>(`/users/me/addresses/${id}`, { method: "PATCH", body: values })
        : api<Address>("/users/me/addresses", { method: "POST", body: values }),
    onSuccess: () => qc.invalidateQueries({ queryKey: addressesKey }),
  });
}

export function useDeleteAddress() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api<null>(`/users/me/addresses/${id}`, { method: "DELETE" }),
    onSuccess: () => qc.invalidateQueries({ queryKey: addressesKey }),
  });
}

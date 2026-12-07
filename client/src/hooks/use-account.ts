"use client";

import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { meQueryKey } from "@/hooks/use-auth";
import { api, ApiClientError } from "@/lib/api";
import { useCart, type CartLine } from "@/store/cart";
import { useUi } from "@/store/ui";
import type { Paginated } from "@/types/api";
import type { MedicineHistory } from "@/types/history";
import type { Order } from "@/types/order";
import type { User } from "@/types/user";

export interface ProfileValues {
  name: string;
  phone: string;
  avatar: string;
}

export function useUpdateProfile() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (values: ProfileValues) => api<User>("/users/me", { method: "PATCH", body: values }),
    onSuccess: (user) => qc.setQueryData(meQueryKey, user),
  });
}

export function useMedicineHistory() {
  return useQuery({ queryKey: ["history"], queryFn: () => api<MedicineHistory>("/users/me/medicine-history") });
}

const PAGE = 5;

export function useOrderTimeline() {
  return useInfiniteQuery({
    queryKey: ["orders", "mine"],
    queryFn: ({ pageParam }) => api<Paginated<Order>>(`/orders/me?page=${pageParam}&limit=${PAGE}`),
    initialPageParam: 1,
    getNextPageParam: (last) => (last.meta.page < last.meta.totalPages ? last.meta.page + 1 : undefined),
  });
}

/** Adds a past order to the cart (server merges at today's prices), then opens the cart drawer. */
export function useReorder() {
  return useMutation({
    mutationFn: (orderId: string) =>
      api<{ cart: CartLine[]; added: string[]; skipped: string[] }>(`/orders/${orderId}/reorder`, { method: "POST" }),
    onSuccess: ({ cart, added, skipped }) => {
      useCart.getState().replace(cart);
      if (added.length === 0) {
        toast.error("Everything in that order is out of stock right now.");
        return;
      }
      if (skipped.length) toast.warning(`Added to cart. Out of stock: ${skipped.join(", ")}`);
      else toast.success(`Added ${added.length} ${added.length === 1 ? "item" : "items"} to your cart`);
      useUi.getState().setCartOpen(true);
    },
    onError: (err) => toast.error(err instanceof ApiClientError ? err.message : "Couldn't reorder. Try again."),
  });
}

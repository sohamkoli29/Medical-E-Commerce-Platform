"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type { AdminMedicine, AdminOrder, AdminSummary } from "@/types/admin";
import type { Paginated } from "@/types/api";
import type { Category } from "@/types/medicine";
import type { OrderStatus } from "@/types/order";

export const adminKeys = {
  all: ["admin"] as const,
  summary: ["admin", "summary"] as const,
  categories: ["admin", "categories"] as const,
  medicines: (params: string) => ["admin", "medicines", params] as const,
  medicine: (id: string) => ["admin", "medicine", id] as const,
  orders: (params: string) => ["admin", "orders", params] as const,
};

export function useAdminSummary() {
  return useQuery({ queryKey: adminKeys.summary, queryFn: () => api<AdminSummary>("/admin/summary") });
}

export function useAdminCategories() {
  return useQuery({ queryKey: adminKeys.categories, queryFn: () => api<Category[]>("/admin/categories"), staleTime: Infinity });
}

export function useAdminMedicines(params: URLSearchParams) {
  const key = params.toString();
  return useQuery({
    queryKey: adminKeys.medicines(key),
    queryFn: () => api<Paginated<AdminMedicine>>(`/admin/medicines?${key}`),
    placeholderData: keepPreviousData,
  });
}

export function useAdminMedicine(id: string) {
  return useQuery({ queryKey: adminKeys.medicine(id), queryFn: () => api<AdminMedicine>(`/admin/medicines/${id}`) });
}

export type MedicinePayload = Omit<AdminMedicine, "id" | "slug" | "category" | "updatedAt" | "timesOrdered">;

/** Invalidate every admin query after a write: lists, summary and counts all depend on it. */
function useAdminMutation<TVars, TResult>(fn: (vars: TVars) => Promise<TResult>) {
  const qc = useQueryClient();
  return useMutation({ mutationFn: fn, onSuccess: () => qc.invalidateQueries({ queryKey: adminKeys.all }) });
}

export const useSaveMedicine = () =>
  useAdminMutation(({ id, values }: { id?: string; values: MedicinePayload }) =>
    id
      ? api<AdminMedicine>(`/admin/medicines/${id}`, { method: "PATCH", body: values })
      : api<AdminMedicine>("/admin/medicines", { method: "POST", body: values }),
  );

export const useSetStock = () =>
  useAdminMutation(({ id, stock }: { id: string; stock: number }) =>
    api<AdminMedicine>(`/admin/medicines/${id}/stock`, { method: "PATCH", body: { stock } }),
  );

export const useDeleteMedicine = () =>
  useAdminMutation((id: string) => api<null>(`/admin/medicines/${id}`, { method: "DELETE" }));

export function useAdminOrders(params: URLSearchParams) {
  const key = params.toString();
  return useQuery({
    queryKey: adminKeys.orders(key),
    queryFn: () => api<Paginated<AdminOrder>>(`/admin/orders?${key}`),
    placeholderData: keepPreviousData,
  });
}

export const useUpdateOrderStatus = () =>
  useAdminMutation(({ id, status }: { id: string; status: OrderStatus }) =>
    api<AdminOrder>(`/admin/orders/${id}/status`, { method: "PATCH", body: { status } }),
  );

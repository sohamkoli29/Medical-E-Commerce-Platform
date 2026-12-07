"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, ApiClientError } from "@/lib/api";
import type { LoginValues, SignupValues } from "@/lib/validators/auth";
import { useUi } from "@/store/ui";
import type { User } from "@/types/user";

export const meQueryKey = ["auth", "me"] as const;

/** The signed-in user, or null for guests. Never throws for a plain 401. */
export function useMe() {
  return useQuery({
    queryKey: meQueryKey,
    queryFn: async () => {
      try {
        return await api<User>("/auth/me");
      } catch (err) {
        if (err instanceof ApiClientError && err.status === 401) return null;
        throw err;
      }
    },
    staleTime: 5 * 60_000,
  });
}

export function useLogin() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (values: LoginValues) => api<User>("/auth/login", { method: "POST", body: values }),
    onSuccess: (user) => qc.setQueryData(meQueryKey, user),
  });
}

export function useSignup() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (values: SignupValues) => api<User>("/auth/register", { method: "POST", body: values }),
    onSuccess: (user) => qc.setQueryData(meQueryKey, user),
  });
}

export function useLogout() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => api<null>("/auth/logout", { method: "POST" }),
    onMutate: () => useUi.getState().setLoggingOut(true),
    onSettled: () => setTimeout(() => useUi.getState().setLoggingOut(false), 1000),
    onSuccess: () => {
      qc.setQueryData(meQueryKey, null);
      // Anything user-specific (orders, addresses…) must not survive a logout.
      qc.removeQueries({ predicate: (q) => q.queryKey[0] !== "auth" });
    },
  });
}

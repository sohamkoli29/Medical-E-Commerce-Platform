"use client";

import { useQuery } from "@tanstack/react-query";
import { CircleCheck, LoaderCircle, TriangleAlert } from "lucide-react";
import { api } from "@/lib/api";
import type { HealthStatus } from "@/types/api";

/** Phase 1 check: proves the /api rewrite reaches Express and Express reaches Postgres. */
export function ApiStatus() {
  const { data, error, isPending, refetch, isFetching } = useQuery({
    queryKey: ["health"],
    queryFn: () => api<HealthStatus>("/health"),
    retry: false,
  });

  if (isPending) {
    return (
      <p className="flex items-center gap-2 text-ink-soft" role="status">
        <LoaderCircle className="size-5 animate-spin" aria-hidden /> Checking the API…
      </p>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col gap-3 rounded-label border border-rx/30 bg-rx-tint p-4 text-ink" role="alert">
        <p className="flex items-start gap-2">
          <TriangleAlert className="mt-1 size-5 shrink-0 text-rx" aria-hidden />
          <span>
            The API isn&apos;t answering. Start it with <code className="font-bold">npm run dev</code> in{" "}
            <code className="font-bold">/server</code>, then check again.
          </span>
        </p>
        <button
          type="button"
          onClick={() => void refetch()}
          disabled={isFetching}
          className="tap self-start rounded-lg border border-input bg-card px-4 font-bold hover:bg-muted"
        >
          {isFetching ? "Checking…" : "Check again"}
        </button>
      </div>
    );
  }

  return (
    <p className="flex items-center gap-2 text-chemist-deep" role="status">
      <CircleCheck className="size-5" aria-hidden />
      API and database connected at {new Date(data.time).toLocaleTimeString("en-IN", { timeStyle: "short" })}
    </p>
  );
}

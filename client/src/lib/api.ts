import type { ApiResponse } from "@/types/api";

export class ApiClientError extends Error {
  constructor(
    public readonly status: number,
    message: string,
    public readonly details?: unknown,
  ) {
    super(message);
    this.name = "ApiClientError";
  }
}

/**
 * In the browser, calls go to the same origin (/api/*) and Next.js proxies them to Express,
 * so the httpOnly auth cookie is sent automatically. On the server (RSC), call Express directly.
 */
const baseUrl = typeof window === "undefined" ? (process.env.API_URL ?? "http://localhost:5000") : "";

type RequestOptions = Omit<RequestInit, "body"> & { body?: unknown };

export async function api<T>(path: string, { body, headers, ...init }: RequestOptions = {}): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${baseUrl}/api${path}`, {
      credentials: "include",
      ...init,
      headers: {
        Accept: "application/json",
        ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
        ...headers,
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiClientError(0, "Can't reach the server right now. Check your connection and try again.");
  }

  let payload: ApiResponse<T> | null = null;
  try {
    payload = (await res.json()) as ApiResponse<T>;
  } catch {
    // Non-JSON response (e.g. the API is down and the proxy returned HTML).
  }

  if (!res.ok || !payload?.success) {
    throw new ApiClientError(
      res.status,
      payload?.message ?? "Can't reach the server right now. Check your connection and try again.",
      payload?.details,
    );
  }
  return payload.data as T;
}

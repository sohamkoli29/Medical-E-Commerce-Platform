/** Mirrors the server's response envelope: { success, data, message }. */
export interface ApiResponse<T> {
  success: boolean;
  data: T | null;
  message: string;
  details?: unknown;
}

export interface Paginated<T> {
  items: T[];
  meta: { page: number; limit: number; total: number; totalPages: number };
}

export interface HealthStatus {
  status: "ok";
  database: "connected";
  time: string;
}

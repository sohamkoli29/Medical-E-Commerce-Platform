import type { Response } from "express";

/** Every endpoint answers with this shape. */
export interface ApiResponse<T> {
  success: boolean;
  data: T | null;
  message: string;
}

export function sendSuccess<T>(res: Response, data: T, message = "OK", status = 200) {
  const body: ApiResponse<T> = { success: true, data, message };
  return res.status(status).json(body);
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export function paginationMeta(page: number, limit: number, total: number): PaginationMeta {
  return { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) };
}

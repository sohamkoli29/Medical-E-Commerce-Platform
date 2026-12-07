import type { Request, Response } from "express";
import type { ApiResponse } from "../utils/response.js";

export function notFound(req: Request, res: Response) {
  const body: ApiResponse<null> = {
    success: false,
    data: null,
    message: `No route for ${req.method} ${req.originalUrl}`,
  };
  res.status(404).json(body);
}

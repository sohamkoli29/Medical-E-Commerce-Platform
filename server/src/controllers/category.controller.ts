import type { Request, Response } from "express";
import { listCategories } from "../services/category.service.js";
import { sendSuccess } from "../utils/response.js";

export async function list(_req: Request, res: Response) {
  sendSuccess(res, await listCategories());
}

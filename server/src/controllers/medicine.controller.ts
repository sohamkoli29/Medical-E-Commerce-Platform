import type { Request, Response } from "express";
import * as medicineService from "../services/medicine.service.js";
import { sendSuccess } from "../utils/response.js";
import type { ListMedicinesQuery } from "../validators/medicine.validator.js";

export async function list(_req: Request, res: Response) {
  const query = res.locals.validated.query as ListMedicinesQuery;
  sendSuccess(res, await medicineService.listMedicines(query));
}

export async function bestsellers(_req: Request, res: Response) {
  const { limit } = res.locals.validated.query as { limit: number };
  sendSuccess(res, await medicineService.listBestsellers(limit));
}

export async function slugs(_req: Request, res: Response) {
  sendSuccess(res, await medicineService.listSlugs());
}

export async function detail(_req: Request, res: Response) {
  const { slug } = res.locals.validated.params as { slug: string };
  sendSuccess(res, await medicineService.getMedicineBySlug(slug));
}

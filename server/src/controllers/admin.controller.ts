import type { Request, Response } from "express";
import type { OrderStatus } from "../generated/prisma/client.js";
import * as admin from "../services/admin.service.js";
import { listCategories } from "../services/category.service.js";
import { sendSuccess } from "../utils/response.js";
import type {
  AdminMedicinesQuery,
  AdminOrdersQuery,
  CreateMedicineInput,
  UpdateMedicineInput,
} from "../validators/admin.validator.js";

const params = (res: Response) => res.locals.validated.params as { id: string };

export async function summary(_req: Request, res: Response) {
  sendSuccess(res, await admin.getSummary());
}

export async function categories(_req: Request, res: Response) {
  sendSuccess(res, await listCategories());
}

export async function listMedicines(_req: Request, res: Response) {
  sendSuccess(res, await admin.listMedicines(res.locals.validated.query as AdminMedicinesQuery));
}

export async function getMedicine(_req: Request, res: Response) {
  sendSuccess(res, await admin.getMedicine(params(res).id));
}

export async function createMedicine(_req: Request, res: Response) {
  sendSuccess(res, await admin.createMedicine(res.locals.validated.body as CreateMedicineInput), "Medicine added", 201);
}

export async function updateMedicine(_req: Request, res: Response) {
  sendSuccess(res, await admin.updateMedicine(params(res).id, res.locals.validated.body as UpdateMedicineInput), "Medicine updated");
}

export async function setStock(_req: Request, res: Response) {
  const { stock } = res.locals.validated.body as { stock: number };
  sendSuccess(res, await admin.setStock(params(res).id, stock), "Stock updated");
}

export async function deleteMedicine(_req: Request, res: Response) {
  await admin.deleteMedicine(params(res).id);
  sendSuccess(res, null, "Medicine deleted");
}

export async function listOrders(_req: Request, res: Response) {
  sendSuccess(res, await admin.listOrders(res.locals.validated.query as AdminOrdersQuery));
}

export async function updateOrderStatus(_req: Request, res: Response) {
  const { status } = res.locals.validated.body as { status: OrderStatus };
  sendSuccess(res, await admin.updateOrderStatus(params(res).id, status), "Order status updated");
}

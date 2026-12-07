import type { Request, Response } from "express";
import { authUser } from "../middlewares/auth.js";
import * as orders from "../services/order.service.js";
import { sendSuccess } from "../utils/response.js";
import type { CreateOrderInput } from "../validators/order.validator.js";

export async function create(req: Request, res: Response) {
  const input = res.locals.validated.body as CreateOrderInput;
  sendSuccess(res, await orders.placeOrder(authUser(req).id, input), "Order placed", 201);
}

export async function mine(req: Request, res: Response) {
  const { page, limit } = res.locals.validated.query as { page: number; limit: number };
  sendSuccess(res, await orders.listMyOrders(authUser(req).id, page, limit));
}

export async function detail(req: Request, res: Response) {
  const { id } = res.locals.validated.params as { id: string };
  sendSuccess(res, await orders.getOrder(authUser(req), id));
}

export async function reorder(req: Request, res: Response) {
  const { id } = res.locals.validated.params as { id: string };
  const result = await orders.reorder(authUser(req).id, id);
  const message = result.skipped.length
    ? `Added ${result.added.length} item(s). Out of stock: ${result.skipped.join(", ")}`
    : "Items added to your cart";
  sendSuccess(res, result, message);
}

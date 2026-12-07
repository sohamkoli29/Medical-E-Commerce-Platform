import type { Request, Response } from "express";
import { authUser } from "../middlewares/auth.js";
import * as cart from "../services/cart.service.js";
import { sendSuccess } from "../utils/response.js";
import type { CartLineInput } from "../validators/cart.validator.js";

export async function get(req: Request, res: Response) {
  sendSuccess(res, await cart.getCart(authUser(req).id));
}

export async function merge(req: Request, res: Response) {
  const { items } = res.locals.validated.body as { items: CartLineInput[] };
  sendSuccess(res, await cart.mergeCart(authUser(req).id, items), "Cart saved");
}

export async function update(req: Request, res: Response) {
  const { items } = res.locals.validated.body as { items: CartLineInput[] };
  sendSuccess(res, await cart.updateCart(authUser(req).id, items), "Cart updated");
}

export async function removeItem(req: Request, res: Response) {
  const { medicineId } = res.locals.validated.params as { medicineId: string };
  sendSuccess(res, await cart.removeFromCart(authUser(req).id, medicineId), "Removed from cart");
}

export async function clear(req: Request, res: Response) {
  await cart.clearCart(authUser(req).id);
  sendSuccess(res, [], "Cart cleared");
}

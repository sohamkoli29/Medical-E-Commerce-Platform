import type { Request, Response } from "express";
import { authUser } from "../middlewares/auth.js";
import * as addresses from "../services/address.service.js";
import { sendSuccess } from "../utils/response.js";
import type { AddressInput, UpdateAddressInput } from "../validators/address.validator.js";

export async function list(req: Request, res: Response) {
  sendSuccess(res, await addresses.listAddresses(authUser(req).id));
}

export async function create(req: Request, res: Response) {
  const input = res.locals.validated.body as AddressInput;
  sendSuccess(res, await addresses.createAddress(authUser(req).id, input), "Address saved", 201);
}

export async function update(req: Request, res: Response) {
  const { id } = res.locals.validated.params as { id: string };
  const input = res.locals.validated.body as UpdateAddressInput;
  sendSuccess(res, await addresses.updateAddress(authUser(req).id, id, input), "Address updated");
}

export async function remove(req: Request, res: Response) {
  const { id } = res.locals.validated.params as { id: string };
  await addresses.deleteAddress(authUser(req).id, id);
  sendSuccess(res, null, "Address deleted");
}

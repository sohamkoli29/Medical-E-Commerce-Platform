import type { Request, Response } from "express";
import { authUser } from "../middlewares/auth.js";
import { getUserById } from "../services/auth.service.js";
import * as users from "../services/user.service.js";
import { ApiError } from "../utils/ApiError.js";
import { sendSuccess } from "../utils/response.js";
import type { UpdateProfileInput } from "../validators/user.validator.js";

export async function me(req: Request, res: Response) {
  const user = await getUserById(authUser(req).id);
  if (!user) throw ApiError.unauthorized();
  sendSuccess(res, user);
}

export async function updateMe(req: Request, res: Response) {
  const input = res.locals.validated.body as UpdateProfileInput;
  sendSuccess(res, await users.updateProfile(authUser(req).id, input), "Profile updated");
}

export async function medicineHistory(req: Request, res: Response) {
  sendSuccess(res, await users.getMedicineHistory(authUser(req).id));
}

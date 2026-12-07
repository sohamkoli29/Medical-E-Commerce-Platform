import type { Request, Response } from "express";
import { chat } from "../services/ai.service.js";
import { sendSuccess } from "../utils/response.js";
import type { ChatInput } from "../validators/ai.validator.js";

export function chatHandler(_req: Request, res: Response) {
  sendSuccess(res, chat(res.locals.validated.body as ChatInput));
}

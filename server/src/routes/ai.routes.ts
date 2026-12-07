import { Router } from "express";
import rateLimit from "express-rate-limit";
import { chatHandler } from "../controllers/ai.controller.js";
import { validate } from "../middlewares/validate.js";
import { chatSchema } from "../validators/ai.validator.js";

const router = Router();

// LLM calls cost money; keep the same limit in place before the real model is wired in.
const chatLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 10,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { success: false, data: null, message: "You're sending messages quickly. Wait a minute and try again." },
});

router.post("/chat", chatLimiter, validate({ body: chatSchema }), chatHandler);

export default router;

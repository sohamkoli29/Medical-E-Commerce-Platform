import { Router } from "express";
import rateLimit from "express-rate-limit";
import * as auth from "../controllers/auth.controller.js";
import { requireAuth } from "../middlewares/auth.js";
import { validate } from "../middlewares/validate.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { loginSchema, registerSchema } from "../validators/auth.validator.js";

const router = Router();

// Stricter limit on credential endpoints to slow down password guessing.
const credentialLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    success: false,
    data: null,
    message: "Too many attempts. Wait 15 minutes and try again.",
  },
});

router.post("/register", credentialLimiter, validate({ body: registerSchema }), asyncHandler(auth.register));
router.post("/login", credentialLimiter, validate({ body: loginSchema }), asyncHandler(auth.login));
router.post("/logout", auth.logout);
router.get("/me", requireAuth, asyncHandler(auth.me));

router.get("/google", auth.googleStart);
router.get("/google/callback", auth.googleCallback);

export default router;

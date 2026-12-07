import { Router } from "express";
import rateLimit from "express-rate-limit";
import * as orders from "../controllers/order.controller.js";
import { requireAuth } from "../middlewares/auth.js";
import { validate } from "../middlewares/validate.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { createOrderSchema, myOrdersQuerySchema, orderParamsSchema } from "../validators/order.validator.js";

const router = Router();
router.use(requireAuth);

const placeOrderLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  limit: 15,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { success: false, data: null, message: "Too many orders in a short time. Wait a few minutes." },
});

router.post("/", placeOrderLimiter, validate({ body: createOrderSchema }), asyncHandler(orders.create));
router.get("/me", validate({ query: myOrdersQuerySchema }), asyncHandler(orders.mine));
router.get("/:id", validate({ params: orderParamsSchema }), asyncHandler(orders.detail));
router.post("/:id/reorder", validate({ params: orderParamsSchema }), asyncHandler(orders.reorder));

export default router;

import { Router } from "express";
import * as cart from "../controllers/cart.controller.js";
import { requireAuth } from "../middlewares/auth.js";
import { validate } from "../middlewares/validate.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { cartItemParamsSchema, mergeCartSchema, updateCartSchema } from "../validators/cart.validator.js";

const router = Router();
router.use(requireAuth);

router.get("/", asyncHandler(cart.get));
router.post("/", validate({ body: mergeCartSchema }), asyncHandler(cart.merge));
router.patch("/", validate({ body: updateCartSchema }), asyncHandler(cart.update));
router.delete("/", asyncHandler(cart.clear));
router.delete("/:medicineId", validate({ params: cartItemParamsSchema }), asyncHandler(cart.removeItem));

export default router;

import { Router } from "express";
import * as admin from "../controllers/admin.controller.js";
import { requireAuth } from "../middlewares/auth.js";
import { requireRole } from "../middlewares/role.js";
import { validate } from "../middlewares/validate.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { sendSuccess } from "../utils/response.js";
import {
  adminMedicinesQuerySchema,
  adminOrdersQuerySchema,
  createMedicineSchema,
  idParamsSchema,
  orderStatusSchema,
  stockSchema,
  updateMedicineSchema,
} from "../validators/admin.validator.js";

// Every admin route sits behind requireAuth + requireRole("ADMIN").
const router = Router();
router.use(requireAuth, requireRole("ADMIN"));

router.get("/ping", (req, res) => sendSuccess(res, { role: req.user?.role }, "Admin access confirmed"));
router.get("/summary", asyncHandler(admin.summary));
router.get("/categories", asyncHandler(admin.categories));

router.get("/medicines", validate({ query: adminMedicinesQuerySchema }), asyncHandler(admin.listMedicines));
router.post("/medicines", validate({ body: createMedicineSchema }), asyncHandler(admin.createMedicine));
router.get("/medicines/:id", validate({ params: idParamsSchema }), asyncHandler(admin.getMedicine));
router.patch("/medicines/:id", validate({ params: idParamsSchema, body: updateMedicineSchema }), asyncHandler(admin.updateMedicine));
router.patch("/medicines/:id/stock", validate({ params: idParamsSchema, body: stockSchema }), asyncHandler(admin.setStock));
router.delete("/medicines/:id", validate({ params: idParamsSchema }), asyncHandler(admin.deleteMedicine));

router.get("/orders", validate({ query: adminOrdersQuerySchema }), asyncHandler(admin.listOrders));
router.patch("/orders/:id/status", validate({ params: idParamsSchema, body: orderStatusSchema }), asyncHandler(admin.updateOrderStatus));

export default router;

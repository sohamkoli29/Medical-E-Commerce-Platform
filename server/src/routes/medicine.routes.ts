import { Router } from "express";
import * as medicines from "../controllers/medicine.controller.js";
import { validate } from "../middlewares/validate.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import {
  bestsellersQuerySchema,
  listMedicinesQuerySchema,
  slugParamsSchema,
} from "../validators/medicine.validator.js";

const router = Router();

router.get("/", validate({ query: listMedicinesQuerySchema }), asyncHandler(medicines.list));
// Static paths are registered before "/:slug" so they aren't read as slugs.
router.get("/bestsellers", validate({ query: bestsellersQuerySchema }), asyncHandler(medicines.bestsellers));
router.get("/slugs", asyncHandler(medicines.slugs));
router.get("/:slug", validate({ params: slugParamsSchema }), asyncHandler(medicines.detail));

export default router;

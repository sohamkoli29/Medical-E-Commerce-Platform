import { Router } from "express";
import * as categories from "../controllers/category.controller.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const router = Router();
router.get("/", asyncHandler(categories.list));

export default router;

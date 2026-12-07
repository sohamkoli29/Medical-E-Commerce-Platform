import { Router } from "express";
import adminRoutes from "./admin.routes.js";
import authRoutes from "./auth.routes.js";
import categoryRoutes from "./category.routes.js";
import healthRoutes from "./health.routes.js";
import medicineRoutes from "./medicine.routes.js";

// Still to come: cart + orders (4), users (5), admin CRUD (6), ai (7).
const router = Router();

router.use("/health", healthRoutes);
router.use("/auth", authRoutes);
router.use("/medicines", medicineRoutes);
router.use("/categories", categoryRoutes);
router.use("/admin", adminRoutes);

export default router;

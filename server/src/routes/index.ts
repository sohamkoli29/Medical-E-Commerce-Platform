import { Router } from "express";
import adminRoutes from "./admin.routes.js";
import authRoutes from "./auth.routes.js";
import healthRoutes from "./health.routes.js";

// Feature routers are mounted here as each phase lands:
// medicines + categories (3), cart + orders (4), users (5), admin CRUD (6), ai (7).
const router = Router();

router.use("/health", healthRoutes);
router.use("/auth", authRoutes);
router.use("/admin", adminRoutes);

export default router;

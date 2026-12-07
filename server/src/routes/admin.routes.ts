import { Router } from "express";
import { requireAuth } from "../middlewares/auth.js";
import { requireRole } from "../middlewares/role.js";
import { sendSuccess } from "../utils/response.js";

// Every admin route sits behind requireAuth + requireRole("ADMIN").
// Medicine CRUD and order management land here in Phase 6.
const router = Router();

router.use(requireAuth, requireRole("ADMIN"));

router.get("/ping", (req, res) => {
  sendSuccess(res, { role: req.user?.role }, "Admin access confirmed");
});

export default router;

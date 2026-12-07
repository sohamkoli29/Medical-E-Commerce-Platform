import { Router } from "express";
import * as addresses from "../controllers/address.controller.js";
import * as users from "../controllers/user.controller.js";
import { requireAuth } from "../middlewares/auth.js";
import { validate } from "../middlewares/validate.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { addressParamsSchema, addressSchema, updateAddressSchema } from "../validators/address.validator.js";
import { updateProfileSchema } from "../validators/user.validator.js";

const router = Router();
router.use(requireAuth);

router.get("/me", asyncHandler(users.me));
router.patch("/me", validate({ body: updateProfileSchema }), asyncHandler(users.updateMe));
router.get("/me/medicine-history", asyncHandler(users.medicineHistory));


router.get("/me/addresses", asyncHandler(addresses.list));
router.post("/me/addresses", validate({ body: addressSchema }), asyncHandler(addresses.create));
router.patch(
  "/me/addresses/:id",
  validate({ params: addressParamsSchema, body: updateAddressSchema }),
  asyncHandler(addresses.update),
);
router.delete("/me/addresses/:id", validate({ params: addressParamsSchema }), asyncHandler(addresses.remove));

export default router;

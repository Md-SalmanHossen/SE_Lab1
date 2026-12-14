// src/modules/pickups/pickup.routes.ts
import { Router } from "express";
import { authenticate, authorize } from "../../middlewares/auth.js";
import { validate } from "../../middlewares/validate.js";
import { idParamSchema } from "../../utils/commonSchemas.js";
import * as pickupController from "./pickup.controller.js";
import {
  assignPickupSchema,
  collectDeviceSchema,
  listPickupsQuerySchema,
  updatePickupStatusSchema,
} from "./pickup.validation.js";

const router = Router();
router.use(authenticate);

router.post("/", authorize("ADMIN"), validate({ body: assignPickupSchema }), pickupController.assignPickup);
router.get(
  "/",
  authorize("ADMIN", "STAFF"),
  validate({ query: listPickupsQuerySchema }),
  pickupController.listPickups,
);
router.patch(
  "/:id/status",
  authorize("STAFF"),
  validate({ params: idParamSchema, body: updatePickupStatusSchema }),
  pickupController.updatePickupStatus,
);
router.patch(
  "/:id/collect",
  authorize("STAFF"),
  validate({ params: idParamSchema, body: collectDeviceSchema }),
  pickupController.collectDevice,
);

export default router;

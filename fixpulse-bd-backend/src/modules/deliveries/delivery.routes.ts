// src/modules/deliveries/delivery.routes.ts
import { Router } from "express";
import { authenticate, authorize } from "../../middlewares/auth.js";
import { validate } from "../../middlewares/validate.js";
import { idParamSchema } from "../../utils/commonSchemas.js";
import * as deliveryController from "./delivery.controller.js";
import {
  assignDeliverySchema,
  confirmDeliverySchema,
  listDeliveriesQuerySchema,
  updateDeliveryStatusSchema,
} from "./delivery.validation.js";

const router = Router();
router.use(authenticate);

router.post("/", authorize("ADMIN"), validate({ body: assignDeliverySchema }), deliveryController.assignDelivery);
router.get(
  "/",
  authorize("ADMIN", "STAFF"),
  validate({ query: listDeliveriesQuerySchema }),
  deliveryController.listDeliveries,
);
router.patch(
  "/:id/status",
  authorize("STAFF"),
  validate({ params: idParamSchema, body: updateDeliveryStatusSchema }),
  deliveryController.updateDeliveryStatus,
);
router.patch(
  "/:id/confirm",
  authorize("STAFF"),
  validate({ params: idParamSchema, body: confirmDeliverySchema }),
  deliveryController.confirmDelivery,
);

export default router;

// src/modules/repairs/repair.routes.ts
import { Router } from "express";
import { authenticate, authorize } from "../../middlewares/auth.js";
import { validate } from "../../middlewares/validate.js";
import { idParamSchema } from "../../utils/commonSchemas.js";
import * as repairController from "./repair.controller.js";
import { completeRepairSchema, repairProgressSchema, startRepairSchema } from "./repair.validation.js";

const router = Router();
router.use(authenticate);

router.post("/start", authorize("TECHNICIAN"), validate({ body: startRepairSchema }), repairController.startRepair);
router.get("/:id", validate({ params: idParamSchema }), repairController.getRepair);
router.post(
  "/:id/progress",
  authorize("TECHNICIAN"),
  validate({ params: idParamSchema, body: repairProgressSchema }),
  repairController.addProgress,
);
router.patch(
  "/:id/complete",
  authorize("TECHNICIAN"),
  validate({ params: idParamSchema, body: completeRepairSchema }),
  repairController.completeRepair,
);

export default router;

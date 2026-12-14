// src/modules/diagnoses/diagnosis.routes.ts
import { Router } from "express";
import { authenticate, authorize } from "../../middlewares/auth.js";
import { validate } from "../../middlewares/validate.js";
import { idParamSchema } from "../../utils/commonSchemas.js";
import * as diagnosisController from "./diagnosis.controller.js";
import { respondDiagnosisSchema, submitDiagnosisSchema } from "./diagnosis.validation.js";

const router = Router();
router.use(authenticate);

router.post(
  "/",
  authorize("TECHNICIAN"),
  validate({ body: submitDiagnosisSchema }),
  diagnosisController.submitDiagnosis,
);

router.get("/:id", validate({ params: idParamSchema }), diagnosisController.getDiagnosis);
router.patch(
  "/:id/respond",
  authorize("CUSTOMER"),
  validate({ params: idParamSchema, body: respondDiagnosisSchema }),
  diagnosisController.respondToDiagnosis,
);

export default router;

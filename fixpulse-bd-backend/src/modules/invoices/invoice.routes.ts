// src/modules/invoices/invoice.routes.ts
import { Router } from "express";
import { authenticate, authorize } from "../../middlewares/auth.js";
import { validate } from "../../middlewares/validate.js";
import { idParamSchema } from "../../utils/commonSchemas.js";
import * as invoiceController from "./invoice.controller.js";
import { listInvoicesQuerySchema, recordPaymentSchema } from "./invoice.validation.js";

const router = Router();
router.use(authenticate);

router.get("/", validate({ query: listInvoicesQuerySchema }), invoiceController.listInvoices);
router.get("/:id", validate({ params: idParamSchema }), invoiceController.getInvoice);
router.patch(
  "/:id/payment",
  authorize("ADMIN", "STAFF"),
  validate({ params: idParamSchema, body: recordPaymentSchema }),
  invoiceController.recordPayment,
);

export default router;

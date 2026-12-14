// src/modules/invoices/invoice.validation.ts
import { z } from "zod";
import { paginationQuerySchema } from "../../utils/commonSchemas.js";

export const listInvoicesQuerySchema = paginationQuerySchema.extend({
  paymentStatus: z.enum(["UNPAID", "PAID"]).optional(),
});

// Manual payment record (no online gateway in this phase).
export const recordPaymentSchema = z.object({
  paymentMethod: z.enum(["CASH", "CARD", "BANK_TRANSFER", "MOBILE_BANKING"]),
});

export type ListInvoicesQuery = z.infer<typeof listInvoicesQuerySchema>;
export type RecordPaymentInput = z.infer<typeof recordPaymentSchema>;

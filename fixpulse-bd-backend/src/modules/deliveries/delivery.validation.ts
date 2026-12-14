// src/modules/deliveries/delivery.validation.ts
import { z } from "zod";
import { paginationQuerySchema } from "../../utils/commonSchemas.js";

export const assignDeliverySchema = z.object({
  bookingId: z.uuid(),
  staffId: z.uuid(),
  note: z.string().trim().max(255).optional(),
});

export const listDeliveriesQuerySchema = paginationQuerySchema.extend({
  status: z.enum(["ASSIGNED", "OUT_FOR_DELIVERY", "DELIVERED", "FAILED"]).optional(),
});

export const updateDeliveryStatusSchema = z.object({
  status: z.enum(["OUT_FOR_DELIVERY", "FAILED"]),
  note: z.string().trim().max(255).optional(),
});

export const confirmDeliverySchema = z.object({
  note: z.string().trim().max(255).optional(),
});

export type AssignDeliveryInput = z.infer<typeof assignDeliverySchema>;
export type ListDeliveriesQuery = z.infer<typeof listDeliveriesQuerySchema>;
export type UpdateDeliveryStatusInput = z.infer<typeof updateDeliveryStatusSchema>;
export type ConfirmDeliveryInput = z.infer<typeof confirmDeliverySchema>;

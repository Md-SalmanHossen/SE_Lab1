// src/modules/repairs/repair.validation.ts
import { z } from "zod";

export const startRepairSchema = z.object({
  bookingId: z.uuid(),
});

export const repairProgressSchema = z.object({
  note: z.string().trim().min(3).max(500),
});

export const completeRepairSchema = z.object({
  note: z.string().trim().max(500).optional(),
});

export type StartRepairInput = z.infer<typeof startRepairSchema>;
export type RepairProgressInput = z.infer<typeof repairProgressSchema>;
export type CompleteRepairInput = z.infer<typeof completeRepairSchema>;

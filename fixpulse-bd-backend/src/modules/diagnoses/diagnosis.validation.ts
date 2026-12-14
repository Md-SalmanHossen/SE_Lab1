// src/modules/diagnoses/diagnosis.validation.ts
import { z } from "zod";

export const submitDiagnosisSchema = z.object({
  bookingId: z.uuid(),
  findings: z.string().trim().min(10).max(2000), // what is wrong
  repairDescription: z.string().trim().min(10).max(2000), // what we will do
  estimatedCost: z.coerce.number().min(0).max(10_000_000), // BDT
  estimatedDurationDays: z.coerce.number().int().min(1).max(60),
});

export const respondDiagnosisSchema = z.object({
  decision: z.enum(["APPROVE", "REJECT"]),
  note: z.string().trim().max(500).optional(),
});

export type SubmitDiagnosisInput = z.infer<typeof submitDiagnosisSchema>;
export type RespondDiagnosisInput = z.infer<typeof respondDiagnosisSchema>;

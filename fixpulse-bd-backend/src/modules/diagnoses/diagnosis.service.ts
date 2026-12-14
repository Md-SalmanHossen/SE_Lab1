// src/modules/diagnoses/diagnosis.service.ts
import { prisma } from "../../config/prisma.js";
import { AppError } from "../../utils/AppError.js";
import { bookingAccessFilter, type CurrentUser } from "../bookings/booking.access.js";
import { moveBookingStatus } from "../bookings/booking.workflow.js";
import type { RespondDiagnosisInput, SubmitDiagnosisInput } from "./diagnosis.validation.js";

export async function submitDiagnosis(technicianId: string, input: SubmitDiagnosisInput) {
  // The booking must be assigned to THIS technician.
  const booking = await prisma.booking.findFirst({
    where: { id: input.bookingId, technicianId },
  });
  if (!booking) throw new AppError(404, "Booking not found or not assigned to you.");

  const { bookingId, ...report } = input;

  return prisma.$transaction(async (tx) => {
    await moveBookingStatus(tx, {
      booking,
      allowedFrom: ["DIAGNOSING"],
      to: "AWAITING_APPROVAL",
      changedById: technicianId,
      note: "Diagnosis submitted. Waiting for customer approval.",
    });
    return tx.diagnosis.create({
      data: { ...report, bookingId, technicianId, status: "PENDING_APPROVAL" },
    });
  });
}

export async function getDiagnosis(user: CurrentUser, diagnosisId: string) {
  const diagnosis = await prisma.diagnosis.findFirst({
    where: { id: diagnosisId, booking: bookingAccessFilter(user) },
    include: {
      booking: { select: { id: true, trackingCode: true, brand: true, model: true, status: true } },
      technician: { select: { id: true, name: true } },
    },
  });
  if (!diagnosis) throw new AppError(404, "Diagnosis not found.");
  return diagnosis;
}

export async function respondToDiagnosis(
  customerId: string,
  diagnosisId: string,
  input: RespondDiagnosisInput,
) {
  const diagnosis = await prisma.diagnosis.findFirst({
    where: { id: diagnosisId, booking: { customerId } }, // only the owner can answer
    include: { booking: true },
  });
  if (!diagnosis) throw new AppError(404, "Diagnosis not found.");

  const approved = input.decision === "APPROVE";

  return prisma.$transaction(async (tx) => {
    // Answer only once: update ONLY IF it is still PENDING_APPROVAL.
    const updated = await tx.diagnosis.updateMany({
      where: { id: diagnosis.id, status: "PENDING_APPROVAL" },
      data: {
        status: approved ? "APPROVED" : "REJECTED",
        customerNote: input.note,
        respondedAt: new Date(),
      },
    });
    if (updated.count === 0) throw new AppError(409, "This estimate was already answered.");

    await moveBookingStatus(tx, {
      booking: diagnosis.booking,
      allowedFrom: ["AWAITING_APPROVAL"],
      to: approved ? "APPROVED" : "ESTIMATE_REJECTED",
      changedById: customerId,
      note: approved ? "Customer approved the estimate" : "Customer rejected the estimate",
    });

    return tx.diagnosis.findUnique({ where: { id: diagnosis.id } });
  });
}

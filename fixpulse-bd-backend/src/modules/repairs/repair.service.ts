// src/modules/repairs/repair.service.ts
// ★ The main business rule lives here:
//   A repair must NEVER start without customer approval of the estimate.
import { prisma } from "../../config/prisma.js";
import { AppError } from "../../utils/AppError.js";
import { makeInvoiceNumber } from "../../utils/codes.js";
import { bookingAccessFilter, type CurrentUser } from "../bookings/booking.access.js";
import { moveBookingStatus } from "../bookings/booking.workflow.js";
import type {
  CompleteRepairInput,
  RepairProgressInput,
  StartRepairInput,
} from "./repair.validation.js";

export async function startRepair(technicianId: string, input: StartRepairInput) {
  const booking = await prisma.booking.findFirst({
    where: { id: input.bookingId, technicianId },
    include: { diagnosis: true },
  });
  if (!booking) throw new AppError(404, "Booking not found or not assigned to you.");

  // Layer 1 (service): clear, friendly error message.
  if (!booking.diagnosis || booking.diagnosis.status !== "APPROVED") {
    throw new AppError(
      409,
      "Repair cannot start: the customer has not approved the estimated cost and duration.",
    );
  }
  const diagnosisId = booking.diagnosis.id;

  return prisma.$transaction(async (tx) => {
    // Layer 2 (state machine): booking must be exactly APPROVED.
    await moveBookingStatus(tx, {
      booking,
      allowedFrom: ["APPROVED"],
      to: "REPAIRING",
      changedById: technicianId,
      note: "Repair started",
    });
    // Layer 3 (database): the trigger on "repairs" re-checks the approval on INSERT,
    // and diagnosisId is a required, unique foreign key.
    return tx.repair.create({
      data: { bookingId: booking.id, diagnosisId, technicianId },
    });
  });
}

async function getOwnRepair(technicianId: string, repairId: string) {
  const repair = await prisma.repair.findFirst({
    where: { id: repairId, technicianId },
    include: { booking: true, diagnosis: true },
  });
  if (!repair) throw new AppError(404, "Repair not found or not assigned to you.");
  return repair;
}

export async function addProgress(technicianId: string, repairId: string, input: RepairProgressInput) {
  const repair = await getOwnRepair(technicianId, repairId);
  if (repair.status !== "IN_PROGRESS") throw new AppError(409, "Repair is already completed.");
  return prisma.repairUpdate.create({ data: { repairId: repair.id, note: input.note } });
}

export async function completeRepair(technicianId: string, repairId: string, input: CompleteRepairInput) {
  const repair = await getOwnRepair(technicianId, repairId);

  return prisma.$transaction(async (tx) => {
    const updated = await tx.repair.updateMany({
      where: { id: repair.id, status: "IN_PROGRESS" },
      data: { status: "COMPLETED", completedAt: new Date() },
    });
    if (updated.count === 0) throw new AppError(409, "Repair is already completed.");

    if (input.note) {
      await tx.repairUpdate.create({ data: { repairId: repair.id, note: input.note } });
    }

    await moveBookingStatus(tx, {
      booking: repair.booking,
      allowedFrom: ["REPAIRING"],
      to: "REPAIRED",
      changedById: technicianId,
      note: "Repair completed. Invoice generated.",
    });

    // Basic invoice: the amount the customer approved.
    const invoice = await tx.invoice.create({
      data: {
        invoiceNumber: makeInvoiceNumber(),
        bookingId: repair.bookingId,
        amount: repair.diagnosis.estimatedCost,
      },
    });

    const finished = await tx.repair.findUnique({ where: { id: repair.id } });
    return { repair: finished, invoice };
  });
}

export async function getRepair(user: CurrentUser, repairId: string) {
  const repair = await prisma.repair.findFirst({
    where: { id: repairId, booking: bookingAccessFilter(user) },
    include: { updates: { orderBy: { createdAt: "asc" } }, technician: { select: { id: true, name: true } } },
  });
  if (!repair) throw new AppError(404, "Repair not found.");
  return repair;
}

// src/modules/deliveries/delivery.service.ts
import { prisma } from "../../config/prisma.js";
import type { Prisma } from "../../generated/prisma/client.js";
import type { DeliveryStatus } from "../../generated/prisma/enums.js";
import { AppError } from "../../utils/AppError.js";
import { buildMeta, getPagination } from "../../utils/pagination.js";
import type { CurrentUser } from "../bookings/booking.access.js";
import { moveBookingStatus } from "../bookings/booking.workflow.js";
import type {
  AssignDeliveryInput,
  ConfirmDeliveryInput,
  ListDeliveriesQuery,
  UpdateDeliveryStatusInput,
} from "./delivery.validation.js";

const allowedDeliveryMoves: Record<DeliveryStatus, DeliveryStatus[]> = {
  ASSIGNED: ["OUT_FOR_DELIVERY", "FAILED"],
  OUT_FOR_DELIVERY: ["DELIVERED", "FAILED"],
  FAILED: ["OUT_FOR_DELIVERY"],
  DELIVERED: [],
};

export async function assignDelivery(adminId: string, input: AssignDeliveryInput) {
  const booking = await prisma.booking.findUnique({ where: { id: input.bookingId } });
  if (!booking) throw new AppError(404, "Booking not found.");

  const staff = await prisma.user.findUnique({ where: { id: input.staffId } });
  if (!staff || staff.role !== "STAFF" || !staff.isActive) {
    throw new AppError(400, "staffId must belong to an active STAFF user.");
  }

  return prisma.$transaction(async (tx) => {
    // Repaired devices AND devices whose estimate was rejected both go back to the customer.
    await moveBookingStatus(tx, {
      booking,
      allowedFrom: ["REPAIRED", "ESTIMATE_REJECTED"],
      to: "DELIVERY_ASSIGNED",
      changedById: adminId,
      note: `Delivery assigned to ${staff.name}`,
    });
    return tx.delivery.create({ data: { bookingId: booking.id, staffId: staff.id, note: input.note } });
  });
}

export async function listDeliveries(user: CurrentUser, query: ListDeliveriesQuery) {
  const where: Prisma.DeliveryWhereInput = {
    ...(user.role === "STAFF" ? { staffId: user.id } : {}),
    ...(query.status ? { status: query.status } : {}),
  };
  const { skip, take } = getPagination(query.page, query.limit);
  const [deliveries, total] = await prisma.$transaction([
    prisma.delivery.findMany({
      where,
      skip,
      take,
      orderBy: { assignedAt: "desc" },
      include: {
        booking: {
          select: {
            id: true, trackingCode: true, brand: true, model: true, pickupAddress: true, status: true,
            customer: { select: { name: true, phone: true } },
            invoice: { select: { id: true, amount: true, paymentStatus: true } },
          },
        },
      },
    }),
    prisma.delivery.count({ where }),
  ]);
  return { deliveries, meta: buildMeta(query.page, query.limit, total) };
}

async function getOwnDelivery(user: CurrentUser, deliveryId: string) {
  const delivery = await prisma.delivery.findUnique({
    where: { id: deliveryId },
    include: { booking: { include: { invoice: true } } },
  });
  if (!delivery || (user.role === "STAFF" && delivery.staffId !== user.id)) {
    throw new AppError(404, "Delivery not found.");
  }
  return delivery;
}

function checkMove(from: DeliveryStatus, to: DeliveryStatus) {
  if (!allowedDeliveryMoves[from].includes(to)) {
    throw new AppError(409, `Delivery cannot move from ${from} to ${to}.`);
  }
}

export async function updateDeliveryStatus(user: CurrentUser, deliveryId: string, input: UpdateDeliveryStatusInput) {
  const delivery = await getOwnDelivery(user, deliveryId);
  checkMove(delivery.status, input.status);
  return prisma.delivery.update({
    where: { id: delivery.id },
    data: { status: input.status, note: input.note ?? delivery.note },
  });
}

export async function confirmDelivery(user: CurrentUser, deliveryId: string, input: ConfirmDeliveryInput) {
  const delivery = await getOwnDelivery(user, deliveryId);
  checkMove(delivery.status, "DELIVERED");

  // A repaired device is handed over only after the invoice is paid.
  const invoice = delivery.booking.invoice;
  if (invoice && invoice.paymentStatus !== "PAID") {
    throw new AppError(409, "Invoice is not paid yet. Record the payment before confirming delivery.");
  }

  return prisma.$transaction(async (tx) => {
    await moveBookingStatus(tx, {
      booking: delivery.booking,
      allowedFrom: ["DELIVERY_ASSIGNED"],
      to: "COMPLETED",
      changedById: user.id,
      note: input.note ?? "Device delivered to customer",
    });
    return tx.delivery.update({
      where: { id: delivery.id },
      data: { status: "DELIVERED", deliveredAt: new Date(), note: input.note ?? delivery.note },
    });
  });
}

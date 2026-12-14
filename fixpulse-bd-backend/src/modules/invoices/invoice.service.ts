// src/modules/invoices/invoice.service.ts
import { prisma } from "../../config/prisma.js";
import type { Prisma } from "../../generated/prisma/client.js";
import { AppError } from "../../utils/AppError.js";
import { buildMeta, getPagination } from "../../utils/pagination.js";
import { bookingAccessFilter, type CurrentUser } from "../bookings/booking.access.js";
import type { ListInvoicesQuery, RecordPaymentInput } from "./invoice.validation.js";

const invoiceInclude = {
  booking: {
    select: {
      id: true, trackingCode: true, brand: true, model: true, status: true,
      customer: { select: { id: true, name: true, email: true } },
    },
  },
} as const;

export async function listInvoices(user: CurrentUser, query: ListInvoicesQuery) {
  const where: Prisma.InvoiceWhereInput = {
    booking: bookingAccessFilter(user),
    ...(query.paymentStatus ? { paymentStatus: query.paymentStatus } : {}),
  };
  const { skip, take } = getPagination(query.page, query.limit);
  const [invoices, total] = await prisma.$transaction([
    prisma.invoice.findMany({ where, skip, take, orderBy: { createdAt: "desc" }, include: invoiceInclude }),
    prisma.invoice.count({ where }),
  ]);
  return { invoices, meta: buildMeta(query.page, query.limit, total) };
}

export async function getInvoice(user: CurrentUser, invoiceId: string) {
  const invoice = await prisma.invoice.findFirst({
    where: { id: invoiceId, booking: bookingAccessFilter(user) },
    include: invoiceInclude,
  });
  if (!invoice) throw new AppError(404, "Invoice not found.");
  return invoice;
}

export async function recordPayment(user: CurrentUser, invoiceId: string, input: RecordPaymentInput) {
  // STAFF can only record payment for a booking they are delivering (cash on delivery).
  const accessWhere: Prisma.InvoiceWhereInput =
    user.role === "STAFF" ? { booking: { delivery: { staffId: user.id } } } : {};

  const invoice = await prisma.invoice.findFirst({ where: { id: invoiceId, ...accessWhere } });
  if (!invoice) throw new AppError(404, "Invoice not found.");

  const updated = await prisma.invoice.updateMany({
    where: { id: invoice.id, paymentStatus: "UNPAID" },
    data: { paymentStatus: "PAID", paymentMethod: input.paymentMethod, paidAt: new Date() },
  });
  if (updated.count === 0) throw new AppError(409, "Invoice is already paid.");

  return prisma.invoice.findUnique({ where: { id: invoice.id }, include: invoiceInclude });
}

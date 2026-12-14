// src/modules/reviews/review.service.ts
import { prisma } from "../../config/prisma.js";
import type { Prisma } from "../../generated/prisma/client.js";
import { AppError } from "../../utils/AppError.js";
import { buildMeta, getPagination } from "../../utils/pagination.js";
import type { CreateReviewInput, ListReviewsQuery, ModerateReviewInput } from "./review.validation.js";

export async function createReview(customerId: string, input: CreateReviewInput) {
  const booking = await prisma.booking.findFirst({
    where: {
      id: input.bookingId, 
      customerId 
    },
    include: {
      delivery: true,
      review: true 
    },
  });
  if (!booking) throw new AppError(404, "Booking not found.");
  if (booking.status !== "COMPLETED" || booking.delivery?.status !== "DELIVERED") {
    throw new AppError(409, "You can review only after the device is delivered.");
  }
  if (booking.review) throw new AppError(409, "You already reviewed this booking.");

  return prisma.review.create({
    data: {
      bookingId: booking.id, 
      customerId, 
      rating: input.rating, 
      comment: input.comment 
    },
  });
}

export async function listReviews(query: ListReviewsQuery) {
  const where: Prisma.ReviewWhereInput = {
    ...(query.status ? { status: query.status } : {}),
    ...(query.rating ? { rating: query.rating } : {}),
  };
  const { skip, take } = getPagination(query.page, query.limit);
  const [reviews, total] = await prisma.$transaction([
    prisma.review.findMany({
      where,
      skip,
      take,
      orderBy: { createdAt: "desc" },
      include: {
        customer: { select: { id: true, name: true } },
        booking: { select: { trackingCode: true, brand: true, model: true } },
      },
    }),
    prisma.review.count({ where }),
  ]);
  return { 
    reviews, 
    meta: buildMeta(query.page, query.limit, total) 
  };
}

export async function listPublicReviews(page: number, limit: number) {
  return listReviews({ 
    page,
    limit, 
    status: "APPROVED" 
  });
}

export async function moderateReview(adminId: string, reviewId: string, input: ModerateReviewInput) {
  const review = await prisma.review.findUnique({ 
    where: { id: reviewId } 
  });
  if (!review) throw new AppError(404, "Review not found.");
  return prisma.review.update({
    where: { id: reviewId },
    data: { 
      status: input.status, 
      moderationNote: input.moderationNote,
      moderatedById: adminId 
    },
  });
}

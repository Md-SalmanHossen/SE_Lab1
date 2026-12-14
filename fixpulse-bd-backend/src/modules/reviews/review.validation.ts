// src/modules/reviews/review.validation.ts
import { z } from "zod";
import { paginationQuerySchema } from "../../utils/commonSchemas.js";

export const createReviewSchema = z.object({
  bookingId: z.uuid(),
  rating: z.coerce.number().int().min(1).max(5),
  comment: z.string().trim().max(1000).optional(),
});

export const listReviewsQuerySchema = paginationQuerySchema.extend({
  status: z.enum(["PENDING", "APPROVED", "HIDDEN"]).optional(),
  rating: z.coerce.number().int().min(1).max(5).optional(),
});

export const moderateReviewSchema = z.object({
  status: z.enum(["APPROVED", "HIDDEN"]),
  moderationNote: z.string().trim().max(255).optional(),
});

export type CreateReviewInput = z.infer<typeof createReviewSchema>;
export type ListReviewsQuery = z.infer<typeof listReviewsQuerySchema>;
export type ModerateReviewInput = z.infer<typeof moderateReviewSchema>;

// src/modules/reviews/review.routes.ts
import { Router } from "express";
import { authenticate, authorize } from "../../middlewares/auth.js";
import { validate } from "../../middlewares/validate.js";
import { idParamSchema, paginationQuerySchema } from "../../utils/commonSchemas.js";
import * as reviewController from "./review.controller.js";
import { createReviewSchema, listReviewsQuerySchema, moderateReviewSchema } from "./review.validation.js";

const router = Router();

// Public: approved reviews only. Defined BEFORE authenticate.
router.get("/public", validate({ query: paginationQuerySchema }), reviewController.listPublicReviews);

router.use(authenticate);
router.post("/", authorize("CUSTOMER"), validate({ body: createReviewSchema }), reviewController.createReview);
router.get("/", authorize("ADMIN"), validate({ query: listReviewsQuerySchema }), reviewController.listReviews);
router.patch(
  "/:id/moderate",
  authorize("ADMIN"),
  validate({ params: idParamSchema, body: moderateReviewSchema }),
  reviewController.moderateReview,
);

export default router;

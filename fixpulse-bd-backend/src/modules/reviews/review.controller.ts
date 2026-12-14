// src/modules/reviews/review.controller.ts
import type { Request, Response } from "express";
import { sendResponse } from "../../utils/sendResponse.js";
import * as reviewService from "./review.service.js";

export async function createReview(req: Request, res: Response) {
  const review = await reviewService.createReview(req.user!.id, res.locals.body);
  sendResponse(res, {
    statusCode: 201, 
    message: "Review submitted. It will be visible after approval.",
    data: review 
  });
}

export async function listReviews(_req: Request, res: Response) {
  const { reviews, meta } = await reviewService.listReviews(res.locals.query);
  sendResponse(res, { 
    message: "Reviews fetched", 
    data: reviews, meta 
  });
}

export async function listPublicReviews(_req: Request, res: Response) {
  const { page, limit } = res.locals.query;
  const { reviews, meta } = await reviewService.listPublicReviews(page, limit);
  sendResponse(res, { 
    message: "Reviews fetched", 
    data: reviews, meta 
  });
}

export async function moderateReview(req: Request, res: Response) {
  const review = await reviewService.moderateReview(req.user!.id, res.locals.params.id, res.locals.body);
  sendResponse(res, {
    message: "Review moderated", 
    data: review 
  });
}

// src/modules/categories/category.routes.ts
import { Router } from "express";
import { authenticate, authorize } from "../../middlewares/auth.js";
import { validate } from "../../middlewares/validate.js";
import * as categoryController from "./category.controller.js";
import { createCategorySchema } from "./category.validation.js";

const router = Router();

// Public: the booking form needs the category list.
router.get("/", categoryController.listCategories);
router.post(
  "/",
  authenticate,
  authorize("ADMIN"),
  validate({ body: createCategorySchema }),
  categoryController.createCategory,
);

export default router;

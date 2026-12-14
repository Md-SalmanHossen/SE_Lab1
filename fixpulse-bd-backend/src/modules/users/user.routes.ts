// src/modules/users/user.routes.ts
// Every route here is ADMIN-only, so we apply the guards once with router.use().
import { Router } from "express";
import { authenticate, authorize } from "../../middlewares/auth.js";
import { validate } from "../../middlewares/validate.js";
import { idParamSchema } from "../../utils/commonSchemas.js";
import * as userController from "./user.controller.js";
import { createUserSchema, listUsersQuerySchema, updateUserSchema } from "./user.validation.js";

const router = Router();

router.use(authenticate, authorize("ADMIN"));

router.get("/", validate({ query: listUsersQuerySchema }), userController.listUsers);
router.post("/", validate({ body: createUserSchema }), userController.createUser);
router.get("/:id", validate({ params: idParamSchema }), userController.getUser);
router.patch(
  "/:id",
  validate({ params: idParamSchema, body: updateUserSchema }),
  userController.updateUser,
);

export default router;

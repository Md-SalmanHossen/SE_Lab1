// src/modules/bookings/booking.routes.ts
import { Router } from "express";
import { authenticate, authorize } from "../../middlewares/auth.js";
import { validate } from "../../middlewares/validate.js";
import { idParamSchema } from "../../utils/commonSchemas.js";
import * as bookingController from "./booking.controller.js";
import {
  assignTechnicianSchema,
  cancelBookingSchema,
  createBookingSchema,
  listBookingsQuerySchema,
} from "./booking.validation.js";

const router = Router();

router.use(authenticate); // every booking route needs a logged-in user

router.post(
  "/",
  authorize("CUSTOMER"),
  validate({ body: createBookingSchema }),
  bookingController.createBooking,
);

// All roles: the service filters the list by role (ownership).
router.get("/", validate({ query: listBookingsQuerySchema }), bookingController.listBookings);
router.get("/:id", validate({ params: idParamSchema }), bookingController.getBooking);

router.patch(
  "/:id/cancel",
  authorize("CUSTOMER", "ADMIN"),
  validate({ params: idParamSchema, body: cancelBookingSchema }),
  bookingController.cancelBooking,
);

router.patch(
  "/:id/assign-technician",
  authorize("ADMIN"),
  validate({ params: idParamSchema, body: assignTechnicianSchema }),
  bookingController.assignTechnician,
);

export default router;

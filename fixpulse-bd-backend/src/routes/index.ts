// src/routes/index.ts
// The central router: every module is mounted under /api/v1/<name>.
import { Router } from "express";
import authRoutes from "../modules/auth/auth.routes.js";
import bookingRoutes from "../modules/bookings/booking.routes.js";
import categoryRoutes from "../modules/categories/category.routes.js";
import deliveryRoutes from "../modules/deliveries/delivery.routes.js";
import diagnosisRoutes from "../modules/diagnoses/diagnosis.routes.js";
import invoiceRoutes from "../modules/invoices/invoice.routes.js";
import pickupRoutes from "../modules/pickups/pickup.routes.js";
import repairRoutes from "../modules/repairs/repair.routes.js";
import reviewRoutes from "../modules/reviews/review.routes.js";
import userRoutes from "../modules/users/user.routes.js";

const router = Router();

router.get("/health", (_req, res) => {
  res.json({ success: true, message: "FixPulse BD API is running", timestamp: new Date().toISOString() });
});

router.use("/auth", authRoutes);
router.use("/users", userRoutes);
router.use("/categories", categoryRoutes);
router.use("/bookings", bookingRoutes);
router.use("/pickups", pickupRoutes);
router.use("/diagnoses", diagnosisRoutes);
router.use("/repairs", repairRoutes);
router.use("/invoices", invoiceRoutes);
router.use("/deliveries", deliveryRoutes);
router.use("/reviews", reviewRoutes);

export default router;

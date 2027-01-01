import express from "express";
import {
  createBooking,
  getAllBooking,
  markBookingAsRead,
  updateBookingStatus,
  deleteBooking,
} from "../controllers/bookingController.js";
import {
  getResortSettings,
  updateResortSettings,
} from "../controllers/userController.js";
import {
  optionalAuth,
  requireAuth,
  requireAdmin,
} from "../middleware/authMiddleware.js";

const router = express.Router();

// Base path: /pcy/admin/booking
router
  .route("/")
  .get(requireAuth, getAllBooking)
  .post(optionalAuth, createBooking);

// Settings routes (MUST come BEFORE /:id)
router.get("/public/settings", getResortSettings);
router.get("/settings", requireAuth, getResortSettings);
router.put("/settings", requireAuth, requireAdmin, updateResortSettings);

// Mark single inquiry as read
router.patch("/:id/read", requireAuth, markBookingAsRead);

// Item path (wildcard /:id stays at the bottom)
router
  .route("/:id")
  .patch(requireAuth, updateBookingStatus)
  .delete(requireAuth, deleteBooking);

export default router;

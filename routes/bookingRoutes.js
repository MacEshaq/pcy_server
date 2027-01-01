import express from "express";
import {
  createBooking,
  getAllBooking,
  markBookingAsRead,
  updateBookingStatus,
  deleteBooking,
} from "../controllers/bookingController.js";
import { optionalAuth, requireAuth } from "../middleware/authMiddleware.js";

const router = express.Router();

// Base path: /pcy/admin/booking (or /pcy/server/inquiry)
router
  .route("/")
  .get(requireAuth, getAllBooking)
  .post(optionalAuth, createBooking);

// Mark single inquiry as read
router.patch("/:id/read", requireAuth, markBookingAsRead);

// Item path
router
  .route("/:id")
  .patch(requireAuth, updateBookingStatus)
  .delete(requireAuth, deleteBooking);

export default router;

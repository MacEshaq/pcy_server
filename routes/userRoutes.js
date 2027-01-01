import express from "express";
import {
  getUsers,
  createUser,
  loginUser,
  getResortSettings,
  updateResortSettings,
} from "../controllers/userController.js";
import { requireAuth, requireAdmin } from "../middleware/authMiddleware.js";

const router = express.Router();

// Public route
router.post("/login", loginUser);

// Admin-only user management routes
router.get("/", requireAuth, requireAdmin, getUsers);
router.post("/", requireAuth, requireAdmin, createUser);

// Admin settings protected routes
router.get("/settings", requireAuth, getResortSettings);
router.put("/settings", requireAuth, requireAdmin, updateResortSettings);

export default router;

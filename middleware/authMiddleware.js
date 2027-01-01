import jwt from "jsonwebtoken";
import User from "../models/userModel.js";

// Attaches req.user if a valid Bearer token is present, without blocking public guests
export const optionalAuth = async (req, res, next) => {
  const { authorization } = req.headers;

  if (!authorization || !authorization.startsWith("Bearer ")) {
    req.user = null;
    return next();
  }

  const token = authorization.split(" ")[1];

  try {
    const { _id } = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(_id).select(
      "_id empname username usertype",
    );
    req.user = user || null;
  } catch {
    req.user = null;
  }

  next();
};

// Verifies the Bearer token and attaches the user to req.user
export const requireAuth = async (req, res, next) => {
  const { authorization } = req.headers;

  if (!authorization || !authorization.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Authorization token required." });
  }

  const token = authorization.split(" ")[1];

  try {
    const { _id } = jwt.verify(token, process.env.JWT_SECRET);

    // Fetch current user from DB (ensures deleted/updated users are caught)
    const user = await User.findById(_id).select(
      "_id empname username usertype",
    );

    if (!user) {
      return res.status(401).json({ error: "User no longer exists." });
    }

    req.user = user;
    next();
  } catch (error) {
    console.log("Auth error:", error.message);
    res.status(401).json({ error: "Request is not authorized." });
  }
};

// Restricts access strictly to admin users (must run after requireAuth)
export const requireAdmin = (req, res, next) => {
  if (!req.user || req.user.usertype !== "admin") {
    return res
      .status(403)
      .json({ error: "Access denied. Admin privileges required." });
  }
  next();
};

/**
 * ============================================================================
 * JWT AUTHENTICATION & AUTHORIZATION MIDDLEWARE NOTES
 * ============================================================================
 *
 * 1. optionalAuth (Soft Authentication - "Are you staff or a public guest?")
 *    - Checks if an `Authorization: Bearer <token>` header is included.
 *    - If missing, invalid, or expired, it does NOT block the request—it sets
 *      `req.user = null` and calls `next()` so public guests can proceed.
 *    - If valid, it fetches the user from MongoDB and attaches them to `req.user`
 *      so controllers can tell whether the request came from staff or a guest.
 *
 * 2. requireAuth (Strict Authentication - "Who are you?")
 *    - Checks for an `Authorization: Bearer <token>` header in incoming requests.
 *    - Verifies the JWT signature and expiration using `process.env.JWT_SECRET`.
 *    - Looks up the user in MongoDB by `_id` (confirming the account still exists
 *      and fetching the latest `usertype`).
 *    - Attaches the verified user document to `req.user` and calls `next()`.
 *    - Returns `401 Unauthorized` if the token is missing, invalid, or expired.
 *
 * 3. requireAdmin (Authorization - "Are you allowed to do this?")
 *    - Must always run AFTER `requireAuth` (relies on `req.user`).
 *    - Checks if `req.user.usertype === "admin"`.
 *    - Returns `403 Forbidden` if a non-admin staff member tries to access an
 *      admin-only endpoint (such as settings or user management).
 *
 * USAGE IN ROUTES:
 * - Public route (no middleware):
 *   router.post("/login", loginUser);
 *
 * - Mixed public/staff route (guests allowed, staff identified via req.user):
 *   router.post("/booking", optionalAuth, createBooking);
 *
 * - Any logged-in staff member:
 *   router.get("/booking", requireAuth, getAllBooking);
 *
 * - Admin-only route (chain requireAuth first, then requireAdmin):
 *   router.put("/settings", requireAuth, requireAdmin, updateSettings);
 * ============================================================================
 */

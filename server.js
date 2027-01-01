import "dotenv/config"; // new ES Modules
import dns from "dns";
dns.setServers(["8.8.8.8", "8.8.4.4"]); // Forces your server to use Google DNS

import express from "express";
import mongoose from "mongoose";
import cors from "cors";

import userRoutes from "./routes/userRoutes.js";
import bookingRoutes from "./routes/bookingRoutes.js";
const app = express();

// **Allow requests from your Vercel frontend and local development.
//  **uncomment cors below once React is uploading to Vercel and backend to Render.
//  ** Render ENV. add 'FRONTEND_URL' as key and vercel link as the value.
const allowedOrigins = [
  process.env.FRONTEND_URL,
  process.env.LOCAL_IP_HOME_URL,
  "http://localhost:5173",
]
  .filter(Boolean)
  .map((url) => url.replace(/\/$/, ""));

app.use(
  cors({
    origin: allowedOrigins,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    credentials: true,
  }),
);

app.use(express.json()); //req.body
app.use(express.urlencoded({ extended: true })); //html form

// Connect to MongoDB
mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => console.log("MongoDB connected successfully!"))
  .catch((err) => console.error("MongoDB connection error:", err));

app.use("/pcy/admin/user", userRoutes);
app.use("/pcy/admin/booking", bookingRoutes);

// Global error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || "Internal Server Error",
  });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server running on ${PORT}`);
});

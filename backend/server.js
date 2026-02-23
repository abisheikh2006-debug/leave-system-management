// ============================================================
// server.js - Main backend entry point (ES MODULE VERSION)
// ============================================================

import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";

// Load environment variables
dotenv.config();

const app = express();

// ---- MIDDLEWARE ----
app.use(express.json());

app.use(
  cors({
    origin: "https://leave-system-management-y4e2.vercel.app",
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    credentials: true,
  }),
);

// ---- DATABASE CONNECTION ----
mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => console.log("✅ MongoDB Connected Successfully"))
  .catch((err) => {
    console.error("❌ MongoDB connection error:", err);
    process.exit(1);
  });

// ---- ROUTES ---- //
import authRoutes from "./routes/auth.js";
import leaveRoutes from "./routes/leaves.js";
import userRoutes from "./routes/users.js";

app.use("/api/auth", authRoutes);
app.use("/api/leaves", leaveRoutes);
app.use("/api/users", userRoutes);

// Health check
app.get("/health", (req, res) => {
  res.json({ status: "OK", message: "Leave Management API is running!" });
});

// Root route
app.get("/", (req, res) => {
  res.json({ message: "Leave Management System API" });
});

// ---- START SERVER ----
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});

export default app;

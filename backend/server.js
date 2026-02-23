import cors from "cors";
import express from "express";
// ============================================================
// server.js - Main backend entry point
// This file starts your Express server
// ============================================================

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const dotenv = require("dotenv");

// Load environment variables from .env file
dotenv.config();

const app = express();

// ---- MIDDLEWARE ----

app.use(
  cors({
    origin: "https://leave-system-management-y4e2.vercel.app",
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    credentials: true,
  }),
);

// Parse incoming JSON requests
app.use(express.json());

// ---- DATABASE CONNECTION ----
// Connect to MongoDB Atlas (free cloud database)
mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => console.log("✅ MongoDB Connected Successfully"))
  .catch((err) => {
    console.error("❌ MongoDB connection error:", err);
    process.exit(1);
  });

// ---- ROUTES ----
const authRoutes = require("./routes/auth");
const leaveRoutes = require("./routes/leaves");
const userRoutes = require("./routes/users");

app.use("/api/auth", authRoutes);
app.use("/api/leaves", leaveRoutes);
app.use("/api/users", userRoutes);

// Health check endpoint - Render uses this to verify your app is running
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

module.exports = app;

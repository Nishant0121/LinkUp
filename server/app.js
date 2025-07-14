const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const authRoutes = require("./routes/auth");

const app = express();

// ✅ Use CORS middleware with default settings for development
app.use(cors());

// ✅ Enable JSON parsing
app.use(express.json());

// ✅ Connect to MongoDB
mongoose
  .connect(process.env.MONGO_URI, {})
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.error("MongoDB connection error:", err));

// ✅ Routes
app.use("/api/auth", authRoutes);

// ✅ Protected route
const authMiddleware = require("./utils/authMiddleware");
app.get("/api/protected", authMiddleware, (req, res) => {
  res.json({ message: "This is a protected route", user: req.user });
});

// ✅ Health check
app.get("/", (req, res) => {
  res.json({ message: "Hello, world!" });
});

module.exports = app;

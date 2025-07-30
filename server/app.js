const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const authRoutes = require("./routes/auth");
const confessionRoutes = require("./routes/confession");
const roomRoutes = require("./routes/room");
const whisperWarRoutes = require("./routes/whisperWar");
const outfitRoutes = require("./routes/outfit");
const reelRoutes = require("./routes/reel");
const typingTestRoutes = require("./routes/typingTest");

const app = express();

// ✅ Use CORS middleware with default settings for development
app.use(
  cors({
    origin: process.env.CLIENT_URL,
    credentials: true, // This is crucial for withCredentials to work
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

console.log(process.env.CLIENT_URL);

// ✅ Enable JSON parsing
app.use(express.json());

// ✅ Connect to MongoDB
mongoose
  .connect(process.env.MONGO_URI, {})
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.error("MongoDB connection error:", err));

// ✅ Routes
app.use("/api/auth", authRoutes);
app.use("/api/confessions", confessionRoutes);
app.use("/api/rooms", roomRoutes);
app.use("/api/whisperwar", whisperWarRoutes);
app.use("/api/outfits", outfitRoutes);
app.use("/api/reels", reelRoutes);
app.use("/api/typing-test", typingTestRoutes);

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

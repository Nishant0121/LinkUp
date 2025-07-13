const express = require("express");
const mongoose = require("mongoose");
require("dotenv").config();

const authRoutes = require("./routes/auth");

const app = express();
app.use(express.json());

// Connect to MongoDB (example URI)
mongoose.connect(process.env.MONGO_URI, {});

// Auth routes
app.use("/api/auth", authRoutes);

// Example protected route
const authMiddleware = require("./utils/authMiddleware");
app.get("/api/protected", authMiddleware, (req, res) => {
  res.json({ message: "This is a protected route", user: req.user });
});

app.get("/", (req, res) => {
  res.json({ message: "Hello, world!" });
});

module.exports = app;

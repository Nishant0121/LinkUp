const mongoose = require("mongoose");

const statsSchema = new mongoose.Schema({
  gamesPlayed: { type: Number, default: 0 },
  wins: { type: Number, default: 0 },
  // Add other stats fields as needed
});

const userSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true, trim: true },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
  },
  passwordHash: { type: String, required: true },
  avatarUrl: { type: String, default: "" },
  gender: { type: String, enum: ["male", "female", "other"], default: "other" },
  stats: { type: statsSchema, default: () => ({}) },
  createdAt: { type: Date, default: Date.now },
  lastLogin: { type: Date, default: null },
});

module.exports = mongoose.model("User", userSchema);

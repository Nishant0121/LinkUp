// server/models/OneLieGame.model.js
const mongoose = require("mongoose");

const OneLieGameSchema = new mongoose.Schema({
  roomId: { type: String, required: true, unique: true },
  players: [
    {
      userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
      socketId: { type: String },
      username: { type: String },
      score: { type: Number, default: 0 },
    },
  ],
  currentRound: { type: Number, default: 0 },
  currentPlayerIndex: { type: Number, default: 0 },
  statements: [
    {
      playerId: { type: mongoose.Schema.Types.ObjectId },
      statements: [String],
      lieIndex: { type: Number },
      votes: [
        {
          playerId: { type: mongoose.Schema.Types.ObjectId },
          votedIndex: { type: Number },
        },
      ],
    },
  ],
  status: {
    type: String,
    enum: ["waiting", "in-progress", "finished"],
    default: "waiting",
  },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("OneLieGame", OneLieGameSchema);

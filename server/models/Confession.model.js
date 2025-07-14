const mongoose = require("mongoose");

const reactionSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  emoji: { type: String, required: true },
  anonymous: { type: Boolean, default: true },
});

const replySchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  text: { type: String, required: true },
  anonymous: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now },
});

const confessionSchema = new mongoose.Schema({
  text: { type: String, required: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  anonymous: { type: Boolean, default: true },
  reactions: [reactionSchema],
  replies: [replySchema],
  roomId: {
    type: String, // Changed from ObjectId to String
    ref: "Room",
    required: false, // Changed from true to false
    default: null, // Added default value
  },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

confessionSchema.pre("save", function (next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model("Confession", confessionSchema);

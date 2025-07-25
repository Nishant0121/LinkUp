const mongoose = require("mongoose");

const roomSchema = new mongoose.Schema({
  participants: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
  ],
  status: {
    type: String,
    enum: ["waiting", "chatting", "revealing", "completed"],
    default: "waiting",
  },
  messages: [
    {
      sender: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
      text: String,
      timestamp: Date,
    },
  ],

  createdAt: {
    type: Date,
    default: Date.now,
  },
  chatStartTime: Date,
  userChoices: {
    type: Map,
    of: String, // 'reveal' or 'leave'
    default: {},
  },
});

module.exports = mongoose.model("BlindChatRoom", roomSchema);

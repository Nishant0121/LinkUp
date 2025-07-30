const mongoose = require("mongoose");

const typingTestSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  wpm: {
    type: Number,
    required: true,
  },
  accuracy: {
    type: Number,
    required: true,
  },
  score: {
    type: Number,
    required: true,
  },
  testDuration: {
    type: Number, // in seconds
    required: true,
  },
  charactersTyped: {
    type: Number,
    required: true,
  },
  correctCharacters: {
    type: Number,
    required: true,
  },
  incorrectCharacters: {
    type: Number,
    required: true,
  },
  testDate: {
    type: Date,
    default: Date.now,
  },
});

const TypingTest = mongoose.model("TypingTest", typingTestSchema);

module.exports = TypingTest;

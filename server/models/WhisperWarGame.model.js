import mongoose from "mongoose";

const whisperWarGameSchema = new mongoose.Schema({
  roomId: {
    type: String,
    ref: "Room",
    required: true,
    unique: true,
  },
  players: [
    {
      userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
      color: {
        type: String,
        required: true,
      },
      isImposter: {
        type: Boolean,
        default: false,
      },
      word: String,
      score: {
        type: Number,
        default: 0,
      },
    },
  ],
  currentRound: {
    type: Number,
    default: 1,
  },
  totalRounds: {
    type: Number,
    default: 3,
  },
  words: {
    mainWord: String,
    imposterWord: String,
  },
  gameState: {
    type: String,
    enum: [
      "waiting",
      "wordAssignment",
      "describing",
      "voting",
      "results",
      "completed",
    ],
    default: "waiting",
  },
  descriptions: [
    {
      playerId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
      description: String,
      timestamp: {
        type: Date,
        default: Date.now,
      },
    },
  ],
  votes: [
    {
      voterId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
      suspectId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    },
  ],
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

whisperWarGameSchema.pre("save", function (next) {
  this.updatedAt = Date.now();
  next();
});

const WhisperWarGame = mongoose.model("WhisperWarGame", whisperWarGameSchema);

export default WhisperWarGame;

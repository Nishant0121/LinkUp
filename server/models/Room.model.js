import mongoose from "mongoose";

const roomSchema = new mongoose.Schema(
  {
    _id: {
      type: String,
      required: false, // Changed from true to false
      default: () => new mongoose.Types.ObjectId().toString(), // Generate default ID
    },
    participants: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],
    roomType: {
      type: String,
      enum: ["confection_booth", "whisper_war"],
      default: "whisper_war",
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    _id: true, // Ensure _id is included
  }
);

const Room = mongoose.model("Room", roomSchema);

export default Room;

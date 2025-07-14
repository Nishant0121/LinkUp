import Room from "../models/Room.model.js";
import Confession from "../models/Confession.model.js";

export const createConfession = async (req, res) => {
  try {
    const { text, anonymous = true, roomId } = req.body;
    const userId = req.user._id;

    const room = await Room.findById(roomId);
    if (!room) {
      return res.status(404).json({ message: "Room not found" });
    }

    const confession = new Confession({
      text,
      userId,
      anonymous,
      roomId,
    });

    await confession.save();
    return res.status(201).json(confession);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const addReaction = async (req, res) => {
  try {
    const { confessionId, emoji, anonymous = true } = req.body;
    const userId = req.user._id;

    const confession = await Confession.findById(confessionId);
    if (!confession) {
      return res.status(404).json({ message: "Confession not found" });
    }

    // Remove existing reaction from this user if exists
    confession.reactions = confession.reactions.filter((reaction) => {
      // Check if reaction.userId exists and is an ObjectId
      if (!reaction.userId || !reaction.userId.equals) {
        return true; // Keep the reaction if userId is invalid
      }
      return !reaction.userId.equals(userId);
    });

    confession.reactions.push({
      userId,
      emoji,
      anonymous,
    });

    await confession.save();
    return res.status(200).json(confession);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const addReply = async (req, res) => {
  try {
    const { confessionId, text, anonymous = true } = req.body;
    const userId = req.user._id;

    const confession = await Confession.findById(confessionId);
    if (!confession) {
      return res.status(404).json({ message: "Confession not found" });
    }

    confession.replies.push({
      userId,
      text,
      anonymous,
    });

    await confession.save();
    return res.status(200).json(confession);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const getConfessions = async (req, res) => {
  try {
    const { roomId } = req.params;
    const confessions = await Confession.find({ roomId })
      .sort({ createdAt: -1 })
      .populate("userId", "username")
      .populate("replies.userId", "username");

    return res.status(200).json(confessions);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

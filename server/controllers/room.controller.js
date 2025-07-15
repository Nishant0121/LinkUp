import Room from "../models/Room.model.js";

export const getConfectionBoothRooms = async (req, res) => {
  try {
    const rooms = await Room.find({ roomType: "confection_booth" });
    return res.status(200).json(rooms);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

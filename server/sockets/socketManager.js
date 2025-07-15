import { Server } from "socket.io";
import Room from "../models/Room.model.js";
import User from "../models/User.model.js";
import Confession from "../models/Confession.model.js";
import dotenv from "dotenv";
dotenv.config();

let io;

const initializeSocket = (server) => {
  console.log(process.env.CLIENT_URL);
  io = new Server(server, {
    cors: {
      origin: process.env.CLIENT_URL,
      methods: ["GET", "POST"],
      credentials: true,
    },
    allowEIO3: true,
  });

  io.on("connection", (socket) => {
    console.log(`User connected: ${socket.id}`);

    // Track rooms for each socket connection
    const socketRooms = new Set();

    socket.on("join_room", async ({ roomId, userId }) => {
      try {
        const user = await User.findById(userId);
        if (!user) {
          socket.emit("error", { message: "User not found" });
          return;
        }

        let room = await Room.findById(roomId);
        if (!room) {
          room = new Room({
            _id: roomId,
            participants: [userId],
          });
          await room.save();
        } else if (!room.participants.includes(userId)) {
          room.participants.push(userId);
          await room.save();
        }

        socket.join(roomId);
        socketRooms.add(roomId);
        socket.emit("room_joined", { roomId, userId });
        io.to(roomId).emit("user_joined", { userId, username: user.username });

        console.log(`User ${user.username} joined room ${roomId}`);
      } catch (error) {
        console.error("Error joining room:", error);
        socket.emit("error", {
          message: "Error joining room",
          details: error.message,
        });
      }
    });

    socket.on("leave_room", async ({ roomId, userId }) => {
      console.log(`Leave room request: roomId = ${roomId}, userId = ${userId}`);
      try {
        const room = await Room.findById(roomId);
        if (room) {
          console.log(
            `Removing user from room: userId = ${userId}, roomId = ${roomId}`
          );
          room.participants = room.participants.filter(
            (id) => id.toString() !== userId
          );
          await room.save();

          // Check if room is now empty
          if (room.participants.length === 0) {
            console.log(`Room ${roomId} is empty - deleting`);
            await Room.deleteOne({ _id: roomId });
          }
        }

        socket.leave(roomId);
        socketRooms.delete(roomId); // Remove room tracking
        socket.emit("room_left", { roomId, userId });
        io.to(roomId).emit("user_left", { userId, roomId });

        console.log(`User ${userId} left room ${roomId}`);
      } catch (error) {
        console.error("Error leaving room:", error);
        socket.emit("error", { message: "Error leaving room" });
      }
    });
    socket.on("join_confession_room", async ({ roomId, userId }) => {
      try {
        const user = await User.findById(userId);
        if (!user) {
          socket.emit("error", { message: "User not found" });
          return;
        }

        let room = await Room.findById(roomId);
        if (!room) {
          room = new Room({
            _id: roomId,
            participants: [userId],
            roomType: "confection_booth",
          });
          await room.save();
        } else if (!room.participants.includes(userId)) {
          room.participants.push(userId);
          await room.save();
        }

        socket.join(roomId);
        socketRooms.add(roomId);
        socket.emit("room_joined", { roomId, userId });
        io.to(roomId).emit("user_joined", { userId, username: user.username });

        console.log(`User ${user.username} joined room ${roomId}`);
      } catch (error) {
        console.error("Error joining room:", error);
        socket.emit("error", {
          message: "Error joining room",
          details: error.message,
        });
      }
    });

    socket.on("leave_confession_room", async ({ roomId, userId }) => {
      console.log(`Leave room request: roomId = ${roomId}, userId = ${userId}`);
      try {
        const room = await Room.findById(roomId);
        if (room) {
          console.log(
            `Removing user from room: userId = ${userId}, roomId = ${roomId}`
          );
          room.participants = room.participants.filter(
            (id) => id.toString() !== userId
          );
          await room.save();
        }

        socket.leave(roomId);
        socketRooms.delete(roomId); // Remove room tracking
        socket.emit("room_left", { roomId, userId });
        io.to(roomId).emit("user_left", { userId, roomId });

        console.log(`User ${userId} left room ${roomId}`);
      } catch (error) {
        console.error("Error leaving room:", error);
        socket.emit("error", { message: "Error leaving room" });
      }
    });

    socket.on("disconnect", async () => {
      console.log(`User disconnected: ${socket.id}`);

      // Handle all rooms this socket was in
      for (const roomId of socketRooms) {
        try {
          const room = await Room.findById(roomId);
          if (room) {
            // Find if this socket's user was in the room
            const userIndex = room.participants.findIndex(
              (id) => id.toString() === socket.userId?.toString()
            );

            if (userIndex !== -1) {
              room.participants.splice(userIndex, 1);
              await room.save();

              // Check if room is now empty
              if (room.participants.length === 0) {
                console.log(`Room ${roomId} is empty - deleting`);
                await Room.deleteOne({ _id: roomId });
              }

              io.to(roomId).emit("user_left", {
                userId: socket.userId,
                roomId,
              });
            }
          }
        } catch (error) {
          console.error(
            `Error handling disconnect from room ${roomId}:`,
            error
          );
        }
      }
    });

    socket.on("new-confession", async (confession) => {
      try {
        const savedConfession = await Confession.findById(
          confession._id
        ).populate("userId", "username");
        io.to(confession.roomId).emit("confession-added", savedConfession);
      } catch (error) {
        console.error("Error emitting new confession:", error);
      }
    });

    socket.on("new-reaction", async ({ confessionId }) => {
      try {
        const confession = await Confession.findById(confessionId)
          .populate("userId", "username")
          .populate("reactions.userId", "username");

        if (confession && confession.roomId) {
          io.to(confession.roomId).emit("reaction-updated", {
            confessionId: confession._id,
            reactions: confession.reactions,
          });
        }
      } catch (error) {
        console.error("Error emitting reaction update:", error);
      }
    });

    socket.on("new-reply", async ({ confessionId }) => {
      try {
        const confession = await Confession.findById(confessionId)
          .populate("userId", "username")
          .populate("replies.userId", "username");

        if (confession && confession.roomId) {
          io.to(confession.roomId).emit("reply-updated", {
            confessionId: confession._id,
            replies: confession.replies,
          });
        }
      } catch (error) {
        console.error("Error emitting reply update:", error);
      }
    });
  });

  return io;
};

const getIO = () => {
  if (!io) {
    throw new Error("Socket.io not initialized");
  }
  return io;
};

export { initializeSocket, getIO };

import { Server } from "socket.io";
import Room from "../models/Room.model.js";
import User from "../models/User.model.js";

let io;

const initializeSocket = (server) => {
  io = new Server(server, {
    cors: {
      origin: process.env.CLIENT_URL || "http://localhost:5173",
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
      console.log(`Join room request: roomId = ${roomId}, userId = ${userId}`);
      try {
        const user = await User.findById(userId);
        if (!user) {
          console.log(`User not found: userId = ${userId}`);
          socket.emit("error", { message: "User not found" });
          return;
        }

        let room = await Room.findById(roomId);
        if (!room) {
          console.log(`Room not found, creating new room: roomId = ${roomId}`);
          room = new Room({
            _id: roomId,
            participants: [userId],
          });
          await room.save();
        } else if (!room.participants.includes(userId)) {
          console.log(
            `Adding user to room: userId = ${userId}, roomId = ${roomId}`
          );
          room.participants.push(userId);
          await room.save();
        }

        socket.join(roomId);
        socketRooms.add(roomId); // Track this room for the socket
        socket.emit("room_joined", { roomId, userId });
        io.to(roomId).emit("user_joined", { userId, roomId });

        console.log(`User ${userId} joined room ${roomId}`);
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

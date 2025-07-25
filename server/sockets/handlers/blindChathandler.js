const BlindChatModel = require("../../models/BlindChat.model");
const User = require("../../models/User.model");

// Keep track of waiting users
const waitingUsers = new Set();

const BlindChatHandlers = (io, socket) => {
  socket.userId = socket.handshake.auth.userId || null;

  const joinMatchmaking = async (userId) => {
    try {
      console.log("Adding user to waiting list:", userId);
      waitingUsers.add(userId);
      socket.emit("waitingForMatch");
      console.log("Current waiting users:", Array.from(waitingUsers));

      // Check if we can create a room
      if (waitingUsers.size >= 2) {
        console.log("Sufficient users found, creating a room...");
        const users = Array.from(waitingUsers).slice(0, 2);

        const room = new BlindChatModel({
          participants: users,
          status: "chatting",
          chatStartTime: new Date(),
        });
        await room.save();
        console.log("Room created with ID:", room._id);

        // Remove matched users from waiting list
        users.forEach((id) => waitingUsers.delete(id));
        console.log("Updated waiting users:", Array.from(waitingUsers));

        // Notify both users
        users.forEach((userId) => {
          console.log(`Notifying user ${userId} about match...`);
          io.sockets.sockets.forEach((s) => {
            console.log(s.userId);
            if (s.userId === userId) {
              console.log(`Found matching socket for user ${userId}`);
              s.join(room._id.toString());
              s.emit("matchFound", { roomId: room._id });
              console.log(`Notified user ${userId} about match`);
            }
          });
        });

        // Set timeout for chat duration
        setTimeout(async () => {
          const updatedRoom = await BlindChatModel.findById(room._id);
          if (updatedRoom && updatedRoom.status === "chatting") {
            updatedRoom.status = "revealing";
            await updatedRoom.save();
            io.to(room._id.toString()).emit("timeUp");
            console.log("Chat timer ended, status updated to 'revealing'.");
          }
        }, 5 * 60 * 1000);
      }
    } catch (error) {
      console.error("Error in joinMatchmaking:", error);
      socket.emit("error", "Failed to join matchmaking");
    }
  };
  const joinRoom = async (roomId, userId) => {
    try {
      const room = await BlindChatModel.findById(roomId);
      if (!room) {
        socket.emit("error", "Room not found");
        return;
      }

      socket.join(roomId);
      io.to(roomId).emit("userJoined", room.participants);
    } catch (error) {
      console.error(error);
      socket.emit("error", "Failed to join room");
    }
  };

  const makeChoice = async ({ roomId, userId, choice }) => {
    try {
      const room = await BlindChatModel.findById(roomId);
      if (!room) {
        socket.emit("error", "Room not found");
        return;
      }

      room.userChoices.set(userId.toString(), choice);
      await room.save();

      io.to(roomId).emit("choiceMade", { userId, choice });

      // Check if both users have made choices
      if (room.userChoices.size === 2) {
        const choices = Array.from(room.userChoices.values());
        if (choices.every((c) => c === "reveal")) {
          room.status = "completed";
          await room.save();
          io.to(roomId).emit("startVideoCall");
        } else {
          io.to(roomId).emit("roomEnded");
          await BlindChatModel.findByIdAndDelete(roomId);
        }
      }
    } catch (error) {
      console.error(error);
      socket.emit("error", "Failed to make choice");
    }
  };

  const sendWhisperMessage = async ({ roomId, message }) => {
    try {
      const room = await BlindChatModel.findById(roomId);
      if (!room) return;

      const msg = {
        sender: socket.userId,
        text: message,
        timestamp: new Date(),
      };

      room.messages.push(msg);
      await room.save();

      io.to(roomId).emit("receiveWhisperMessage", {
        sender: socket.userId,
        message,
        timestamp: msg.timestamp.toLocaleTimeString(),
      });
    } catch (err) {
      console.error("Error saving message:", err);
      socket.emit("error", "Failed to send message");
    }
  };

  const leaveMatchmaking = (userId) => {
    waitingUsers.delete(userId);
  };

  const leaveRoom = async (roomId, userId) => {
    try {
      const room = await BlindChatModel.findById(roomId);
      if (!room) return;

      // Notify all users in the room that someone left
      io.to(roomId).emit("roomEnded");

      // Remove user from room in memory and DB
      room.participants = room.participants.filter(
        (id) => id.toString() !== userId
      );
      await room.save();

      socket.leave(roomId);

      // Delete room if empty
      await BlindChatModel.findByIdAndDelete(roomId);
    } catch (error) {
      console.error("Error in leaveRoom:", error);
    }
  };

  socket.on("joinMatchmaking", joinMatchmaking);
  socket.on("joinRoom", joinRoom);
  socket.on("makeChoice", makeChoice);
  socket.on("leaveMatchmaking", leaveMatchmaking);
  socket.on("leaveRoom", leaveRoom);
  socket.on("sendWhisperMessage", sendWhisperMessage);

  // Clean up when user disconnects
  socket.on("disconnect", () => {
    if (socket.userId) {
      leaveMatchmaking(socket.userId);
    }
  });
};

module.exports = BlindChatHandlers;

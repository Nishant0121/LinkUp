const BlindChatModel = require("../../models/BlindChat.model");
const User = require("../../models/User.model");

// Keep track of waiting users
const waitingUsers = new Set();

const peerConnections = new Map();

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
              console.log(`Joined room ${room._id} for user ${userId}`);
              s.emit("matchFound", { roomId: room._id });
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
        }, 20 * 1000);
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
          io.to(roomId).emit("startVideoCall", { roomId });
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

  const startVideoCall = async (roomId) => {
    try {
      const room = await BlindChatModel.findById(roomId);
      if (!room) {
        console.error("Room not found for video call");
        return;
      }

      // Notify both users to start video call setup
      io.to(roomId).emit("startVideoCall", { roomId });
    } catch (error) {
      console.error("Error starting video call:", error);
    }
  };

  const handleWebRTCOffer = async ({ roomId, offer }) => {
    try {
      // Broadcast the offer to other participants
      socket.to(roomId).emit("webRTCOffer", { offer, senderId: socket.userId });
    } catch (error) {
      console.error("Error handling WebRTC offer:", error);
    }
  };

  const handleWebRTCAnswer = async ({ roomId, answer }) => {
    try {
      // Broadcast the answer to the original offerer
      socket
        .to(roomId)
        .emit("webRTCAnswer", { answer, senderId: socket.userId });
    } catch (error) {
      console.error("Error handling WebRTC answer:", error);
    }
  };

  const handleICECandidate = async ({ roomId, candidate }) => {
    try {
      // Send the ICE candidate to the other peer
      socket
        .to(roomId)
        .emit("webRTCICECandidate", { candidate, senderId: socket.userId });
    } catch (error) {
      console.error("Error handling ICE candidate:", error);
    }
  };

  const getRoomParticipants = async (roomId, callback) => {
    try {
      const room = await BlindChatModel.findById(roomId);
      if (!room) {
        callback({ error: "Room not found" });
        return;
      }
      callback({ participants: room.participants });
    } catch (error) {
      console.error("Error getting room participants:", error);
      callback({ error: "Failed to get participants" });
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
  socket.on("startVideoCall", startVideoCall);
  socket.on("webRTCOffer", handleWebRTCOffer);
  socket.on("webRTCAnswer", handleWebRTCAnswer);
  socket.on("webRTCICECandidate", handleICECandidate);
  socket.on("getRoomParticipants", getRoomParticipants);

  // Clean up when user disconnects
  socket.on("disconnect", () => {
    if (socket.userId) {
      leaveMatchmaking(socket.userId);
    }
    // Clean up any peer connections
    peerConnections.forEach((pc, roomId) => {
      if (pc[socket.userId]) {
        pc[socket.userId].close();
        delete pc[socket.userId];
      }
    });
  });
};

module.exports = BlindChatHandlers;

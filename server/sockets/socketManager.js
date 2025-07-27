import { Server } from "socket.io";
import roomHandlers from "./handlers/roomHandlers.js";
import confessionHandlers from "./handlers/confessionHandlers.js";
import whisperWarHandlers from "./handlers/whisperWarHandlers.js";
import rateOutfitHandler from "./handlers/rateOutfitHandler.js";
import BlindChatHandlers from "./handlers/blindChathandler.js";
import oneLieHandlers from "./handlers/oneLieHandlers.js";

let io;

const initializeSocket = (server) => {
  io = new Server(server, {
    cors: {
      origin: process.env.CLIENT_URL,
      methods: ["GET", "POST"],
      credentials: true,
    },
    allowEIO3: true,
  });

  const onConnection = (socket) => {
    console.log(`User connected: ${socket.id}`);

    // Initialize handlers
    roomHandlers(io, socket);
    confessionHandlers(io, socket);
    whisperWarHandlers(io, socket);
    rateOutfitHandler(io, socket);
    BlindChatHandlers(io, socket);
    oneLieHandlers(io, socket);
  };

  io.on("connection", onConnection);

  return io;
};

const getIO = () => {
  if (!io) {
    throw new Error("Socket.io not initialized");
  }
  return io;
};

export { initializeSocket, getIO };

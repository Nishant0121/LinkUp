import { Server } from "socket.io";
import roomHandlers from "./handlers/roomHandlers.js";
import confessionHandlers from "./handlers/confessionHandlers.js";
import whisperWarHandlers from "./handlers/whisperWarHandlers.js";
import registerSketchHandlers from "./handlers/sketchGameHandlers.js";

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

    if (!io.rooms) {
      io.rooms = {};
    }

    // Initialize handlers
    roomHandlers(io, socket);
    confessionHandlers(io, socket);
    whisperWarHandlers(io, socket);
    registerSketchHandlers(io, socket, io.rooms);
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

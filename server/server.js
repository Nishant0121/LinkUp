const http = require("http");
const app = require("./app");
const { Server } = require("socket.io");

// Create HTTP server
const server = http.createServer(app);

// Setup WebSocket
const io = new Server(server, {
  cors: {
    origin: "*", // adjust for security in production
    methods: ["GET", "POST"],
  },
});

// Socket handlers
require("./sockets/videoSocket")(io);
require("./sockets/gameSocket")(io);

// Start server
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

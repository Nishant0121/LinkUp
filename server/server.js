const http = require("http");
const app = require("./app");
const { Server } = require("socket.io");
const { initializeSocket } = require("./sockets/socketManager");

// Create HTTP server
const server = http.createServer(app);

// Start server
const PORT = process.env.PORT || 5000;

initializeSocket(server);
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

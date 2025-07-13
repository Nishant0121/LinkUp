module.exports = (io) => {
  io.on("connection", (socket) => {
    console.log("Game socket connected:", socket.id);

    socket.on("disconnect", () => {
      console.log("Game socket disconnected:", socket.id);
    });
  });
};

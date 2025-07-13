module.exports = (io) => {
  io.on("connection", (socket) => {
    console.log("Video socket connected:", socket.id);

    socket.on("disconnect", () => {
      console.log("Video socket disconnected:", socket.id);
    });
  });
};

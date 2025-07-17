import Confession from "../../models/Confession.model.js";

const confessionHandlers = (io, socket) => {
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
};

export default confessionHandlers;

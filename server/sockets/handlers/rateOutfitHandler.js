const Outfit = require("../../models/Outfit.model.js");

const rateOutfitHandler = (io, socket) => {
  socket.on("rateOutfit", async ({ outfitId, score, emoji, userId }) => {
    try {
      if (!outfitId || !userId || !score || !emoji) {
        return socket.emit("rateError", {
          message: "Missing required fields.",
        });
      }

      const outfit = await Outfit.findById(outfitId);
      if (!outfit) {
        return socket.emit("rateError", { message: "Outfit not found." });
      }

      // Optional: prevent duplicate rating by same user
      const existingRatingIndex = outfit.ratings.findIndex(
        (r) => r.userId.toString() === userId
      );

      if (existingRatingIndex >= 0) {
        // If you want to update their rating instead:
        outfit.ratings[existingRatingIndex].score = score;
        outfit.ratings[existingRatingIndex].emoji = emoji;
        outfit.ratings[existingRatingIndex].ratedAt = new Date();
      } else {
        // Otherwise, add new rating
        outfit.ratings.push({
          userId,
          score,
          emoji,
          ratedAt: new Date(),
        });
      }

      // Recalculate average rating
      const total = outfit.ratings.reduce((sum, r) => sum + r.score, 0);
      outfit.averageRating = total / outfit.ratings.length;

      await outfit.save();

      // Emit updated rating to ALL clients
      io.emit("outfitRated", {
        outfitId: outfit._id,
        averageRating: outfit.averageRating,
        totalRatings: outfit.ratings.length,
        lastRating: {
          userId,
          score,
          emoji,
          ratedAt: new Date(),
        },
      });
    } catch (err) {
      console.error("Socket rating error:", err);
      socket.emit("rateError", {
        message: "Server error while rating outfit.",
      });
    }
  });
};

module.exports = rateOutfitHandler;

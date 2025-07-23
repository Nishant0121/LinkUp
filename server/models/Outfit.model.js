const mongoose = require("mongoose");
const { Schema } = mongoose;

const RatingSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
  score: { type: Number, min: 1, max: 10, required: true },
  emoji: { type: String, required: true }, // e.g., 😍, 😐, 😬, etc.
  ratedAt: { type: Date, default: Date.now },
});

const OutfitSchema = new Schema({
  images: [{ type: String, required: true }], // Array of image URLs
  uploader: { type: Schema.Types.ObjectId, ref: "User", required: true }, // User who uploaded the outfit
  description: { type: String }, // Optional description
  tags: [{ type: String }], // e.g., ['casual', 'summer', 'streetwear']
  ratings: [RatingSchema], // Array of ratings from other users
  averageRating: { type: Number, default: 0 }, // Can be auto-updated via middleware
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

// Optional: Middleware to update averageRating
OutfitSchema.pre("save", function (next) {
  if (this.ratings.length > 0) {
    const total = this.ratings.reduce((sum, r) => sum + r.score, 0);
    this.averageRating = total / this.ratings.length;
  }
  next();
});

const Outfit = mongoose.model("Outfit", OutfitSchema);
module.exports = Outfit;

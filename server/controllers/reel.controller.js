const Reel = require("../models/Reel.model");
const User = require("../models/User.model");
const cloudinary = require("../utils/cloudinary");
const { validateDuration } = require("../utils/helpers.js");

exports.uploadReel = async (req, res) => {
  try {
    console.log(req.user);
    if (!req.user) {
      console.error("No video file provided");
      return res.status(400).json({ message: "No video file provided" });
    }
    if (!req.file) {
      console.error("No video file provided");
      return res.status(400).json({ message: "No video file provided" });
    }

    // Check video duration (must be less than 30 seconds)
    const duration = await validateDuration(req.file.buffer);
    if (duration > 30) {
      console.error("Video must be less than 30 seconds");
      return res
        .status(400)
        .json({ message: "Video must be less than 30 seconds" });
    }

    // Upload video to Cloudinary
    console.log("Uploading video...");
    const videoResult = await new Promise((resolve) => {
      const stream = cloudinary.uploader.upload_stream(
        { resource_type: "video", folder: "reels" },
        (error, result) => {
          if (error) {
            console.error("Error uploading video:", error);
            throw error;
          }
          resolve(result);
        }
      );
      stream.end(req.file.buffer);
    });
    console.log("Video uploaded:", videoResult);

    // Generate thumbnail
    const thumbnailUrl = videoResult.url.replace(".mp4", ".jpg");

    const newReel = new Reel({
      user: req.user.userId,
      videoUrl: videoResult.secure_url,
      thumbnailUrl,
      caption: req.body.caption || "",
      tags: req.body.tags
        ? req.body.tags.split(",").map((tag) => tag.trim())
        : [],
      duration,
    });

    await newReel.save();
    res.status(201).json(newReel);
  } catch (error) {
    console.error("Error uploading reel:", error);
    res
      .status(500)
      .json({ message: "Error uploading reel", error: error.message });
  }
};

exports.getReels = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 5;
    const skip = (page - 1) * limit;

    const reels = await Reel.aggregate([
      {
        $addFields: {
          viralScore: {
            $sum: [
              { $size: "$likes" },
              { $size: "$comments" },
              { $multiply: [{ $size: "$comments" }, 2] },
            ],
          },
        },
      },
      { $sort: { viralScore: -1, createdAt: -1 } },
      { $skip: skip },
      { $limit: limit },
      {
        $lookup: {
          from: "users",
          localField: "user",
          foreignField: "_id",
          as: "user",
        },
      },
      { $unwind: "$user" },
    ]);

    res.json(reels);
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error fetching reels", error: error.message });
  }
};

exports.likeReel = async (req, res) => {
  try {
    const reel = await Reel.findById(req.params.reelId);
    if (!reel) {
      return res.status(404).json({ message: "Reel not found" });
    }

    const userId = req.user.userId;
    const likeIndex = reel.likes.indexOf(userId);

    if (likeIndex === -1) {
      reel.likes.push(userId);
    } else {
      reel.likes.splice(likeIndex, 1);
    }

    await reel.save();
    res.json(reel);
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error updating like", error: error.message });
  }
};

exports.addComment = async (req, res) => {
  try {
    const reel = await Reel.findById(req.params.reelId);
    if (!reel) {
      return res.status(404).json({ message: "Reel not found" });
    }

    const newComment = {
      user: req.user.userId,
      text: req.body.text,
    };

    reel.comments.push(newComment);
    await reel.save();

    // Populate user info in the response
    const populatedComment = await Reel.populate(reel, {
      path: "comments.user",
      select: "username profilePicture",
    });

    res.json(populatedComment.comments[populatedComment.comments.length - 1]);
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error adding comment", error: error.message });
  }
};

exports.getReelsByUser = async (req, res) => {
  try {
    const userId = req.params.userId;
    const reels = await Reel.find({ user: userId })
      .populate("user", "username profilePicture")
      .sort({ createdAt: -1 });
    res.json(reels);
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error fetching user reels", error: error.message });
  }
};

exports.getLikedReels = async (req, res) => {
  try {
    const userId = req.user.userId;
    const reels = await Reel.find({ likes: userId })
      .populate("user", "username profilePicture")
      .sort({ createdAt: -1 });
    res.json(reels);
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error fetching liked reels", error: error.message });
  }
};

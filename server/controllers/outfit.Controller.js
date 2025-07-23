const Outfit = require("../models/Outfit.model");
const User = require("../models/User.model");
const { getIO } = require("../sockets/socketManager");
const cloudinary = require("../utils/cloudinary");

exports.addOutfit = async (req, res) => {
  try {
    const { userId, description, tags } = req.body;
    const files = req.files;

    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: "User not found" });

    const imageUrls = await Promise.all(
      files.map((file) => {
        return new Promise((resolve, reject) => {
          const stream = cloudinary.uploader.upload_stream(
            { folder: "outfits" },
            (error, result) => {
              if (error) return reject(error);
              resolve(result.secure_url);
            }
          );
          stream.end(file.buffer);
        });
      })
    );

    const outfit = new Outfit({
      images: imageUrls,
      uploader: user._id,
      description,
      tags: tags?.split(",").map((t) => t.trim()) || [],
    });

    await outfit.save();

    const io = getIO();
    io.emit("newOutfit", outfit);

    res.status(201).json({ message: "Outfit uploaded successfully", outfit });
  } catch (error) {
    console.error("Upload error:", error);
    res.status(500).json({ message: error.message });
  }
};

exports.getOutfits = async (req, res) => {
  try {
    const outfits = await Outfit.find()
      .sort({ createdAt: -1 })
      .populate("uploader", "username profilePic"); // Optional: populate uploader info
    res.json({ outfits });
  } catch (error) {
    console.error("Error fetching outfits:", error);
    res.status(500).json({ message: "Failed to fetch outfits." });
  }
};

exports.getOutfitsByUser = async (req, res) => {
  try {
    const { userId } = req.params;
    const outfits = await Outfit.find({ uploader: userId })
      .sort({ createdAt: -1 })
      .populate("uploader", "username profilePic"); // Optional: populate uploader info
    res.json({ outfits });
  } catch (error) {
    console.error("Error fetching outfits:", error);
    res.status(500).json({ message: "Failed to fetch outfits." });
  }
};

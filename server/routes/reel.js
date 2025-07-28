const express = require("express");
const router = express.Router();
const reelController = require("../controllers/reel.controller");
const upload = require("../middleware/multer");
const authMiddleware = require("../utils/authMiddleware");

router.post(
  "/upload",
  authMiddleware,
  upload.single("video"),
  reelController.uploadReel
);
router.get("/", reelController.getReels);
router.post("/:reelId/like", authMiddleware, reelController.likeReel);
router.post("/:reelId/comment", authMiddleware, reelController.addComment);
router.get("/user/:userId", reelController.getReelsByUser);
router.get("/liked", authMiddleware, reelController.getLikedReels);

module.exports = router;

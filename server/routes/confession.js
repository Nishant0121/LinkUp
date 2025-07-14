const express = require("express");
const router = express.Router();
const confessionController = require("../controllers/confession.controller");
const authMiddleware = require("../utils/authMiddleware");

router.post("/", authMiddleware, confessionController.createConfession);
router.post("/reaction", authMiddleware, confessionController.addReaction);
router.post("/reply", authMiddleware, confessionController.addReply);
router.get("/:roomId", confessionController.getConfessions);

module.exports = router;

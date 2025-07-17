const express = require("express");
const router = express.Router();
const whisperWarController = require("../controllers/whisperWar.controller");
const authMiddleware = require("../utils/authMiddleware");

router.post("/create", authMiddleware, whisperWarController.createGame);
router.post("/start", authMiddleware, whisperWarController.startGame);
router.post(
  "/describe",
  authMiddleware,
  whisperWarController.submitDescription
);
router.post("/vote", authMiddleware, whisperWarController.submitVote);

module.exports = router;

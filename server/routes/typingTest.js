const express = require("express");
const router = express.Router();
const typingTestController = require("../controllers/typingTest.controller");
const authMiddleware = require("../utils/authMiddleware");

router.post("/submit", authMiddleware, typingTestController.submitTestResult);
router.get("/leaderboard", typingTestController.getLeaderboard);
router.get("/my-tests", authMiddleware, typingTestController.getUserTests);

module.exports = router;

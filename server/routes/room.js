const express = require("express");
const { getConfectionBoothRooms } = require("../controllers/room.controller");
const router = express.Router();

router.get("/confection_booth", getConfectionBoothRooms);

module.exports = router;

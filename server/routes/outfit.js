const express = require("express");
const {
  addOutfit,
  getOutfits,
  getOutfitsByUser,
} = require("../controllers/outfit.Controller");
const upload = require("../middleware/multer");

const router = express.Router();

// route with image upload support
router.post("/add/outfit", upload.array("images", 5), addOutfit); // supports up to 5 images

// route to get an outfit by ID
router.get("/get/outfits", getOutfits);

router.get("/get/outfits/:userId", getOutfitsByUser);

module.exports = router;

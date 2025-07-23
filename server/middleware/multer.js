const multer = require("multer");
const storage = multer.memoryStorage(); // Use memory for direct buffer upload to Cloudinary
const upload = multer({ storage });

module.exports = upload;

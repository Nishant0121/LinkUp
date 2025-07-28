// helpers.js
const { getVideoDurationInSeconds } = require("get-video-duration");
const tmp = require("tmp");
const fs = require("fs");

exports.validateDuration = async (buffer) => {
  return new Promise((resolve, reject) => {
    // Create a temporary file
    const tmpFile = tmp.fileSync({ postfix: ".mp4" });
    fs.writeFileSync(tmpFile.name, buffer);

    getVideoDurationInSeconds(tmpFile.name)
      .then((duration) => {
        tmpFile.removeCallback(); // Clean up
        resolve(duration);
      })
      .catch((error) => {
        tmpFile.removeCallback();
        reject(new Error("Error validating video duration"));
      });
  });
};

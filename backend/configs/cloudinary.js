const { v2: cloudinary } = require("cloudinary");

// Ensure environment variables are present — helpful when dotenv wasn't loaded early
if (
  !process.env.CLOUDINARY_CLOUD_NAME ||
  !process.env.CLOUDINARY_API_KEY ||
  !process.env.CLOUDINARY_API_SECRET
) {
  console.warn(
    "Cloudinary env vars missing: make sure you called require('dotenv').config() before importing cloudinary config",
  );
}

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

/**
 * Upload a buffer (from multer) to Cloudinary.
 * @param {Buffer} fileBuffer – the file's buffer
 * @param {string} folder    – Cloudinary folder, e.g. "scorify/tournaments"
 * @returns {Promise<string>} – the secure_url of the uploaded image
 */
const uploadToCloudinary = (fileBuffer, folder = "scorify") => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: "image",
        transformation: [
          { width: 512, height: 512, crop: "limit" },
          { quality: "auto", fetch_format: "auto" },
        ],
      },
      (error, result) => {
        if (error) return reject(error);
        resolve(result.secure_url);
      },
    );
    stream.end(fileBuffer);
  });
};

module.exports = { cloudinary, uploadToCloudinary };

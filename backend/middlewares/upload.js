const cloudinary = require("cloudinary").v2;
const multer = require("multer");
const path = require("path");
const crypto = require("crypto");

const hasCloudinary = Boolean(process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET);
const TYPES = { "image/jpeg": ".jpg", "image/png": ".png", "image/webp": ".webp" };

let storage;
if (hasCloudinary) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });
  // minimal multer storage engine that streams straight to Cloudinary
  storage = {
    _handleFile(req, file, cb) {
      const stream = cloudinary.uploader.upload_stream(
        { folder: "carrental", allowed_formats: ["jpg", "png", "jpeg", "webp"] },
        (error, result) => (error ? cb(error) : cb(null, { path: result.secure_url, filename: result.public_id })),
      );
      file.stream.pipe(stream);
    },
    _removeFile(req, file, cb) {
      cloudinary.uploader.destroy(file.filename).then(() => cb(null), cb);
    },
  };
} else {
  // local fallback so uploads work without an account
  storage = multer.diskStorage({
    destination: path.join(__dirname, "..", "uploads"),
    filename: (req, file, cb) => cb(null, crypto.randomUUID() + TYPES[file.mimetype]),
  });
}

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => (TYPES[file.mimetype] ? cb(null, true) : cb(Object.assign(new Error("Only JPG, PNG or WEBP images are allowed"), { status: 400 }))),
});

upload.url = (req, file) => (hasCloudinary ? file.path : `${req.protocol}://${req.get("host")}/uploads/${file.filename}`);

module.exports = upload;

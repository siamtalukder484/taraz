const multer = require("multer");
const ApiError = require("../utils/ApiError");

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif"];

// Files stay in memory until the service uploads them to Cloudinary, so nothing is
// uploaded when validation fails.
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_IMAGE_SIZE, files: 10 },
  fileFilter: (req, file, cb) => {
    if (IMAGE_TYPES.includes(file.mimetype)) return cb(null, true);
    cb(new ApiError(400, "Images must be JPG, PNG, WebP or AVIF"));
  },
});

// e.g. upload.single("image") or upload.array("images", 6)
module.exports = upload;

const cloudinary = require("../config/cloudinary");
const ApiError = require("../utils/ApiError");

// Uploads one multer file (kept in memory) and returns what we store: { url, publicId }
const uploadImage = (file, folder) =>
  new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: `taraz/${folder}`, resource_type: "image" },
      (error, result) => {
        if (error) {
          console.error("Cloudinary upload failed:", error.message);
          return reject(new ApiError(502, "Could not upload the image. Please try again."));
        }
        resolve({ url: result.secure_url, publicId: result.public_id });
      }
    );
    stream.end(file.buffer);
  });

// Uploads all files, or none: if one fails, the ones already uploaded are deleted.
const uploadImages = async (files = [], folder) => {
  const results = await Promise.allSettled(files.map((file) => uploadImage(file, folder)));
  const uploaded = results.filter((r) => r.status === "fulfilled").map((r) => r.value);
  const failed = results.find((r) => r.status === "rejected");
  if (failed) {
    await deleteImages(uploaded.map((image) => image.publicId));
    throw failed.reason;
  }
  return uploaded;
};

// Best effort: a leftover file in Cloudinary must not fail the request.
const deleteImages = async (publicIds = []) => {
  await Promise.all(
    publicIds.filter(Boolean).map((publicId) =>
      cloudinary.uploader
        .destroy(publicId)
        .catch((error) => console.error(`Could not delete image ${publicId}:`, error.message))
    )
  );
};

module.exports = { uploadImage, uploadImages, deleteImages };

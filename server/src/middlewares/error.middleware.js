const multer = require("multer");
const ApiError = require("../utils/ApiError");

const notFound = (req, res, next) => {
  next(new ApiError(404, `Route not found: ${req.method} ${req.path}`));
};

const MULTER_MESSAGES = {
  LIMIT_FILE_SIZE: "Each image must be 5 MB or smaller",
  LIMIT_FILE_COUNT: "Too many images",
  LIMIT_UNEXPECTED_FILE: "Too many images, or an image sent in the wrong field",
};

// Express 5 sends errors from async controllers here automatically, so
// controllers don't need try/catch. Express needs all 4 parameters.
const errorHandler = (err, req, res, next) => {
  if (res.headersSent) return next(err);

  let statusCode = 500;
  let message = "Something went wrong";
  let errors = [];

  if (err instanceof ApiError) {
    ({ statusCode, message, errors } = err);
  } else if (err instanceof multer.MulterError) {
    statusCode = 400;
    message = MULTER_MESSAGES[err.code] || err.message;
  } else if (err.name === "CastError") {
    // e.g. GET /products/not-an-id
    statusCode = 400;
    message = `Invalid ${err.path}`;
  } else if (err.code === 11000) {
    statusCode = 409;
    message = `${Object.keys(err.keyPattern || {}).join(", ") || "Value"} already exists`;
  } else if (err.expose && err.status >= 400 && err.status < 500) {
    // Errors from Express itself, e.g. broken JSON or a body that is too large
    statusCode = err.status;
    message = err.type === "entity.parse.failed" ? "Invalid JSON in request body" : err.message;
  }

  if (statusCode >= 500) console.error(err);

  res.status(statusCode).json({ success: false, message, errors });
};

module.exports = { notFound, errorHandler };

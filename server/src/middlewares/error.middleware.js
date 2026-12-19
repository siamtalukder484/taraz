const ApiError = require("../utils/ApiError");

const notFound = (req, res, next) => {
  next(new ApiError(404, `Route not found: ${req.method} ${req.path}`));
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

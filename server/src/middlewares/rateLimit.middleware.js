const { rateLimit } = require("express-rate-limit");
const env = require("../config/env");
const ApiError = require("../utils/ApiError");

// Slows down password and code guessing. Counted per IP address.
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: env.isProduction ? 20 : 200,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res, next) => next(new ApiError(429, "Too many attempts. Please try again later.")),
});

module.exports = { authLimiter };

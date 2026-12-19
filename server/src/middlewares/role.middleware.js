const ApiError = require("../utils/ApiError");

// Use after requireAuth, e.g. router.post("/", requireAuth, requireRole("admin"), ...)
const requireRole = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) {
    throw new ApiError(403, "You do not have permission to do this");
  }
  next();
};

module.exports = requireRole;

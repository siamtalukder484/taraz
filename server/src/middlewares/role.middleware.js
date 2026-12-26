const ApiError = require("../utils/ApiError");

// Roles that can manage the catalog (categories and products).
const STAFF_ROLES = ["admin", "moderator"];

// Use after requireAuth, e.g. router.post("/", requireAuth, requireRole("admin"), ...)
const requireRole = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) {
    throw new ApiError(403, "You do not have permission to do this");
  }
  next();
};

const isStaff = (user) => Boolean(user && STAFF_ROLES.includes(user.role));

module.exports = requireRole;
module.exports.STAFF_ROLES = STAFF_ROLES;
module.exports.isStaff = isStaff;

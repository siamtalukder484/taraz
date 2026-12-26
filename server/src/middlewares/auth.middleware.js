const User = require("../modules/users/users.model");
const ApiError = require("../utils/ApiError");
const { verifyAccessToken } = require("../utils/generateToken");

const userFromRequest = async (req) => {
  const [scheme, token] = (req.headers.authorization || "").split(" ");
  const payload = scheme === "Bearer" && token ? verifyAccessToken(token) : null;
  // Read from the database so a deleted user or changed role takes effect at once.
  return payload ? User.findById(payload.sub) : null;
};

// Requires the header "Authorization: Bearer <accessToken>" and sets req.user
const requireAuth = async (req, res, next) => {
  const user = await userFromRequest(req);
  if (!user) throw new ApiError(401, "Please log in");
  req.user = user;
  next();
};

// For public routes that show more to staff: sets req.user when a valid token is
// sent, and otherwise carries on as a guest.
const optionalAuth = async (req, res, next) => {
  req.user = (await userFromRequest(req)) || undefined;
  next();
};

module.exports = requireAuth;
module.exports.optionalAuth = optionalAuth;

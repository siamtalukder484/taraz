const User = require("../modules/users/users.model");
const ApiError = require("../utils/ApiError");
const { verifyAccessToken } = require("../utils/generateToken");

// Requires the header "Authorization: Bearer <accessToken>" and sets req.user
const requireAuth = async (req, res, next) => {
  const [scheme, token] = (req.headers.authorization || "").split(" ");
  const payload = scheme === "Bearer" && token ? verifyAccessToken(token) : null;
  if (!payload) throw new ApiError(401, "Please log in");

  // Read from the database so a deleted user or changed role takes effect at once.
  const user = await User.findById(payload.sub);
  if (!user) throw new ApiError(401, "Please log in");

  req.user = user;
  next();
};

module.exports = requireAuth;

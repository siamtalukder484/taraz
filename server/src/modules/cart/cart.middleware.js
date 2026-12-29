const env = require("../../config/env");
const cartService = require("./cart.service");
const requireAuth = require("../../middlewares/auth.middleware");

const GUEST_COOKIE = "guestCart";
const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;

const cookieOptions = {
  httpOnly: true,
  secure: env.isProduction,
  sameSite: "lax",
  path: `${env.baseUrl.replace(/\/+$/, "")}/cart`,
};

const startGuestCart = (res, guestId) =>
  res.cookie(GUEST_COOKIE, guestId, { ...cookieOptions, maxAge: cartService.GUEST_CART_TTL_MS });

// The cookie comes from the browser, so accept only the exact shape we create.
const readGuestId = (req) => {
  const value = req.cookies[GUEST_COOKIE];
  return typeof value === "string" && UUID.test(value) ? value : null;
};

// Sets req.cartOwner to { user }, { guestId }, or null for a guest without a cart.
// A request that carries a token must have a valid one: treating an expired token as a
// guest would show the wrong cart, while a 401 makes the client refresh and retry.
const cartOwner = async (req, res, next) => {
  const guestId = readGuestId(req);
  if (!req.headers.authorization) {
    req.cartOwner = guestId ? { guestId } : null;
    return next();
  }

  await requireAuth(req, res, () => {});
  req.cartOwner = { user: req.user._id };
  if (guestId) {
    await cartService.mergeGuestCart(guestId, req.user._id);
    res.clearCookie(GUEST_COOKIE, cookieOptions);
  }
  next();
};

module.exports = { cartOwner, startGuestCart };

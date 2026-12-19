const env = require("../../config/env");
const authService = require("./auth.service");
const sendResponse = require("../../utils/ApiResponse");
const { REFRESH_TOKEN_TTL_MS } = require("../../utils/generateToken");

const REFRESH_COOKIE = "refreshToken";

// httpOnly: JavaScript in the browser can't read it. path: only sent to /auth routes.
const cookieOptions = {
  httpOnly: true,
  secure: env.isProduction,
  sameSite: "lax",
  path: `${env.baseUrl.replace(/\/+$/, "")}/auth`,
};

const setRefreshCookie = (res, token) =>
  res.cookie(REFRESH_COOKIE, token, { ...cookieOptions, maxAge: REFRESH_TOKEN_TTL_MS });

const register = async (req, res) => {
  const { user, emailSent } = await authService.register(req.body);
  const message = emailSent
    ? "Account created. Check your email for the verification code."
    : "Account created, but we could not send the email. Please request a new code.";
  sendResponse(res, 201, message, { user });
};

const verifyEmail = async (req, res) => {
  await authService.verifyEmail(req.body);
  sendResponse(res, 200, "Email verified. You can now log in.");
};

const resendVerification = async (req, res) => {
  await authService.resendVerification(req.body);
  sendResponse(res, 200, "If this account needs verification, a code has been sent.");
};

const login = async (req, res) => {
  const { user, accessToken, refreshToken } = await authService.login(req.body);
  setRefreshCookie(res, refreshToken);
  sendResponse(res, 200, "Logged in", { user, accessToken });
};

const refreshToken = async (req, res) => {
  const tokens = await authService.refresh(req.cookies[REFRESH_COOKIE]);
  setRefreshCookie(res, tokens.refreshToken);
  sendResponse(res, 200, "Token refreshed", { accessToken: tokens.accessToken });
};

const logout = async (req, res) => {
  await authService.logout(req.cookies[REFRESH_COOKIE]);
  res.clearCookie(REFRESH_COOKIE, cookieOptions);
  sendResponse(res, 200, "Logged out");
};

const forgotPassword = async (req, res) => {
  await authService.forgotPassword(req.body);
  sendResponse(res, 200, "If this email is registered, a reset code has been sent.");
};

const resetPassword = async (req, res) => {
  await authService.resetPassword(req.body);
  sendResponse(res, 200, "Password changed. Please log in again.");
};

const me = (req, res) => sendResponse(res, 200, "Current user", { user: req.user });

module.exports = {
  register,
  verifyEmail,
  resendVerification,
  login,
  refreshToken,
  logout,
  forgotPassword,
  resetPassword,
  me,
};

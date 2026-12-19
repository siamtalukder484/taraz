const crypto = require("crypto");
const jwt = require("jsonwebtoken");
const env = require("../config/env");

const ACCESS_TOKEN_TTL = "15m";
const REFRESH_TOKEN_TTL_MS = 7 * 24 * 60 * 60 * 1000;

const signAccessToken = (userId) =>
  jwt.sign({}, env.accessTokenSecret, { subject: String(userId), expiresIn: ACCESS_TOKEN_TTL });

// jwtid is random, so every refresh token is unique even within the same second.
const signRefreshToken = (userId, sessionId) =>
  jwt.sign({ sid: String(sessionId) }, env.refreshTokenSecret, {
    subject: String(userId),
    jwtid: crypto.randomUUID(),
    expiresIn: REFRESH_TOKEN_TTL_MS / 1000,
  });

// Both return the payload, or null when the token is invalid or expired.
const verify = (token, secret) => {
  try {
    return jwt.verify(token, secret, { algorithms: ["HS256"] });
  } catch {
    return null;
  }
};
const verifyAccessToken = (token) => verify(token, env.accessTokenSecret);
const verifyRefreshToken = (token) => verify(token, env.refreshTokenSecret);

module.exports = {
  REFRESH_TOKEN_TTL_MS,
  signAccessToken,
  signRefreshToken,
  verifyAccessToken,
  verifyRefreshToken,
};

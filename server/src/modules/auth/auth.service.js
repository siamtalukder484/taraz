const crypto = require("crypto");
const bcrypt = require("bcryptjs");
const env = require("../../config/env");
const User = require("../users/users.model");
const { Session, Code } = require("./auth.model");
const sendEmail = require("../../services/email.service");
const ApiError = require("../../utils/ApiError");
const {
  REFRESH_TOKEN_TTL_MS,
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
} = require("../../utils/generateToken");

const BCRYPT_ROUNDS = 12;
const CODE_TTL_MS = 10 * 60 * 1000;
const CODE_RESEND_WAIT_MS = 60 * 1000;
const CODE_MAX_ATTEMPTS = 5;
const REFRESH_GRACE_MS = 10 * 1000;

const hash = (value) =>
  crypto.createHmac("sha256", env.refreshTokenSecret).update(value).digest("hex");

const hashPassword = (password) => bcrypt.hash(password, BCRYPT_ROUNDS);

// ---------- Email codes ----------

const EMAILS = {
  "verify-email": { subject: "Verify your Taraz account", label: "verification code" },
  "reset-password": { subject: "Reset your Taraz password", label: "password reset code" },
};

const sendCode = async (user, purpose) => {
  const filter = { user: user._id, purpose };
  const now = Date.now();

  const previous = await Code.findOne(filter);
  if (previous && now - previous.sentAt.getTime() < CODE_RESEND_WAIT_MS) return;

  const code = String(crypto.randomInt(0, 1_000_000)).padStart(6, "0");
  await Code.findOneAndUpdate(
    filter,
    { codeHash: hash(code), attempts: 0, sentAt: now, expiresAt: now + CODE_TTL_MS },
    { upsert: true }
  );

  const { subject, label } = EMAILS[purpose];
  try {
    await sendEmail({
      to: user.email,
      subject,
      text: `Your ${label} is ${code}. It expires in 10 minutes.\n\nIf you did not request this, you can ignore this email.`,
    });
  } catch (error) {
    // Remove the unsent code so the user can ask for another one immediately.
    await Code.deleteOne({ ...filter, codeHash: hash(code) });
    throw error;
  }
};

// For "resend" and "forgot password": we don't wait for the email, so neither the
// answer nor its speed reveals whether the address has an account.
const sendCodeInBackground = (user, purpose) => {
  sendCode(user, purpose).catch((error) => console.error("Could not send email:", error.message));
};

// Returns the user when the code is right, otherwise throws. A code works once.
const useCode = async (email, purpose, code) => {
  const invalid = new ApiError(400, "Invalid or expired code");

  const user = await User.findOne({ email });
  if (!user) throw invalid;

  // Count the attempt before checking it, so parallel guesses can't pass the limit.
  const saved = await Code.findOneAndUpdate(
    {
      user: user._id,
      purpose,
      expiresAt: { $gt: new Date() },
      attempts: { $lt: CODE_MAX_ATTEMPTS },
    },
    { $inc: { attempts: 1 } }
  );
  if (!saved || saved.codeHash !== hash(code)) throw invalid;

  const { deletedCount } = await Code.deleteOne({ _id: saved._id, codeHash: saved.codeHash });
  if (deletedCount === 0) throw invalid;

  return user;
};

// ---------- Account ----------

const register = async ({ name, email, password }) => {
  if (await User.exists({ email })) throw new ApiError(409, "Email is already registered");

  // Role is never taken from the request: public sign-up always creates a customer.
  const user = await User.create({ name, email, password: await hashPassword(password) });

  let emailSent = true;
  try {
    await sendCode(user, "verify-email");
  } catch (error) {
    console.error("Could not send email:", error.message);
    emailSent = false;
  }
  return { user, emailSent };
};

const verifyEmail = async ({ email, code }) => {
  const user = await useCode(email, "verify-email", code);
  user.isEmailVerified = true;
  await user.save();
};

const resendVerification = async ({ email }) => {
  const user = await User.findOne({ email, isEmailVerified: false });
  if (user) sendCodeInBackground(user, "verify-email");
};

const forgotPassword = async ({ email }) => {
  const user = await User.findOne({ email });
  if (user) sendCodeInBackground(user, "reset-password");
};

const resetPassword = async ({ email, code, password }) => {
  const user = await useCode(email, "reset-password", code);
  user.password = await hashPassword(password);
  user.isEmailVerified = true; // the code proved they own this email
  await user.save();
  await Session.deleteMany({ user: user._id }); // log out every device
};

// ---------- Sessions ----------

// Compared when the email doesn't exist, so both cases take the same time.
const dummyHash = bcrypt.hashSync(crypto.randomUUID(), BCRYPT_ROUNDS);

const login = async ({ email, password }) => {
  const user = await User.findOne({ email }).select("+password");
  const passwordMatches = await bcrypt.compare(password, user ? user.password : dummyHash);
  if (!user || !passwordMatches) throw new ApiError(401, "Invalid email or password");
  if (!user.isEmailVerified) throw new ApiError(403, "Please verify your email first");

  const session = new Session({ user: user._id, expiresAt: Date.now() + REFRESH_TOKEN_TTL_MS });
  const refreshToken = signRefreshToken(user._id, session._id);
  session.tokenHash = hash(refreshToken);
  await session.save();

  return { user, accessToken: signAccessToken(user._id), refreshToken };
};

// Each refresh token works once: using it returns a new pair.
const refresh = async (oldToken) => {
  const expired = new ApiError(401, "Session expired. Please log in again.");

  const payload = oldToken && verifyRefreshToken(oldToken);
  if (!payload) throw expired;

  const refreshToken = signRefreshToken(payload.sub, payload.sid);
  const session = await Session.findOneAndUpdate(
    { _id: payload.sid, tokenHash: hash(oldToken) },
    {
      tokenHash: hash(refreshToken),
      rotatedAt: Date.now(),
      expiresAt: Date.now() + REFRESH_TOKEN_TTL_MS,
    }
  );

  if (!session) {
    // An already used token may be stolen, so end that session. Just after a refresh
    // it is more likely two browser tabs refreshing together, so only reject it.
    await Session.deleteOne({
      _id: payload.sid,
      rotatedAt: { $lt: new Date(Date.now() - REFRESH_GRACE_MS) },
    });
    throw expired;
  }

  if (!(await User.exists({ _id: payload.sub }))) {
    await Session.deleteOne({ _id: payload.sid });
    throw expired;
  }

  return { accessToken: signAccessToken(payload.sub), refreshToken };
};

const logout = async (refreshToken) => {
  const payload = refreshToken && verifyRefreshToken(refreshToken);
  if (payload) await Session.deleteOne({ _id: payload.sid });
};

module.exports = {
  hashPassword,
  register,
  verifyEmail,
  resendVerification,
  forgotPassword,
  resetPassword,
  login,
  refresh,
  logout,
};

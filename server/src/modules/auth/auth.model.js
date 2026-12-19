const mongoose = require("mongoose");

const userRef = { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true };

// One document per logged-in device. Only a hash of the refresh token is stored.
const sessionSchema = new mongoose.Schema({
  user: { ...userRef, index: true },
  tokenHash: { type: String, required: true },
  rotatedAt: { type: Date, default: Date.now },
  expiresAt: { type: Date, required: true },
});

// The 6-digit codes we email. One active code per user and purpose.
const codeSchema = new mongoose.Schema({
  user: userRef,
  purpose: { type: String, enum: ["verify-email", "reset-password"], required: true },
  codeHash: { type: String, required: true },
  attempts: { type: Number, default: 0 },
  sentAt: { type: Date, required: true },
  expiresAt: { type: Date, required: true },
});
codeSchema.index({ user: 1, purpose: 1 }, { unique: true });

// MongoDB deletes these documents by itself after expiresAt.
sessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
codeSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

module.exports = {
  Session: mongoose.model("Session", sessionSchema),
  Code: mongoose.model("Code", codeSchema),
};

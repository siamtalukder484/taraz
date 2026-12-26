const mongoose = require("mongoose");

const ROLES = ["customer", "moderator", "admin"];

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    // Always a bcrypt hash. Hidden from queries unless you ask with .select("+password")
    password: { type: String, required: true, select: false },
    role: { type: String, enum: ROLES, default: "customer" },
    isEmailVerified: { type: Boolean, default: false },
  },
  {
    timestamps: true,
    toJSON: {
      versionKey: false,
      transform: (doc, ret) => {
        delete ret.password;
        return ret;
      },
    },
  }
);

userSchema.index({ role: 1, createdAt: -1 });

const User = mongoose.model("User", userSchema);
User.ROLES = ROLES;

module.exports = User;

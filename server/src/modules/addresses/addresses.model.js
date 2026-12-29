const mongoose = require("mongoose");

const addressSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    // Who receives the parcel, which may not be the account holder.
    name: { type: String, required: true, trim: true },
    phone: { type: String, required: true },
    fullAddress: { type: String, required: true, trim: true },
    district: { type: String, required: true },
    isDefault: { type: Boolean, default: false },
  },
  { timestamps: true, toJSON: { versionKey: false } }
);

module.exports = mongoose.model("Address", addressSchema);

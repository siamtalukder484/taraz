const mongoose = require("mongoose");

// One line per product + size + color. No price here: it is always read from the product.
const itemSchema = new mongoose.Schema({
  product: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
  size: { type: String, default: "" },
  color: { type: String, default: "" },
  quantity: { type: Number, required: true, min: 1 },
});

// A cart belongs to a user, or to a guest known only by a random id in a cookie.
const cartSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    guestId: { type: String },
    items: { type: [itemSchema], default: [] },
    // Guest carts only.
    expiresAt: { type: Date },
  },
  // optimisticConcurrency: two changes at the same moment can't overwrite each other;
  // the second save fails and the service tries it again.
  { timestamps: true, optimisticConcurrency: true }
);

// One cart per user and per guest.
cartSchema.index({ user: 1 }, { unique: true, partialFilterExpression: { user: { $type: "objectId" } } });
cartSchema.index({ guestId: 1 }, { unique: true, partialFilterExpression: { guestId: { $type: "string" } } });
// MongoDB deletes abandoned guest carts by itself.
cartSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

module.exports = mongoose.model("Cart", cartSchema);

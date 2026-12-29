const mongoose = require("mongoose");
const { STATUSES } = require("./orders.status");

const { ObjectId } = mongoose.Schema.Types;

// Copied from the product when the order is placed: later changes to the product's
// name or price must not change what the customer agreed to.
const itemSchema = new mongoose.Schema(
  {
    product: { type: ObjectId, ref: "Product", required: true },
    name: { type: String, required: true },
    slug: { type: String, required: true },
    sku: String,
    image: String,
    size: { type: String, default: "" },
    color: { type: String, default: "" },
    price: { type: Number, required: true, min: 0 },
    quantity: { type: Number, required: true, min: 1 },
    lineTotal: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    // What customers and staff call the order, e.g. TZ-7K2M9QXA
    orderNumber: { type: String, required: true, unique: true },
    user: { type: ObjectId, ref: "User", required: true },
    // Sent by the checkout page. Placing the same checkout twice gives the same order.
    checkoutId: { type: String, required: true },
    items: { type: [itemSchema], required: true },
    // A copy too, so editing a saved address doesn't move old orders.
    address: {
      name: { type: String, required: true },
      phone: { type: String, required: true },
      fullAddress: { type: String, required: true },
      district: { type: String, required: true },
    },
    note: { type: String, default: "" },
    subtotal: { type: Number, required: true, min: 0 },
    deliveryCharge: { type: Number, required: true, min: 0 },
    total: { type: Number, required: true, min: 0 },
    status: { type: String, enum: STATUSES, required: true },
    // Separate from the order's status.
    payment: {
      method: { type: String, enum: ["cod"], default: "cod" },
      status: { type: String, enum: ["unpaid", "paid", "refunded"], default: "unpaid" },
      paidAt: Date,
    },
    // Every status with its time, and who set it.
    history: [
      {
        _id: false,
        status: { type: String, enum: STATUSES, required: true },
        at: { type: Date, default: Date.now },
        by: { type: ObjectId, ref: "User" },
      },
    ],
  },
  { timestamps: true }
);

orderSchema.index({ user: 1, checkoutId: 1 }, { unique: true });
orderSchema.index({ user: 1, createdAt: -1 });
orderSchema.index({ status: 1, createdAt: -1 });

module.exports = mongoose.model("Order", orderSchema);

const mongoose = require("mongoose");

// How many of one product + size + color are left. A product without sizes or colors
// has a single row with both empty.
const inventorySchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
    size: { type: String, default: "" },
    color: { type: String, default: "" },
    stock: { type: Number, required: true, min: 0, default: 0 },
  },
  { timestamps: true }
);

inventorySchema.index({ product: 1, size: 1, color: 1 }, { unique: true });
// For "which products are in stock".
inventorySchema.index({ stock: 1, product: 1 });

module.exports = mongoose.model("Inventory", inventorySchema);

const mongoose = require("mongoose");

const imageSchema = new mongoose.Schema(
  { url: { type: String, required: true }, publicId: { type: String, required: true } },
  { _id: false }
);

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true },
    description: { type: String, trim: true, default: "" },
    // Prices are always read from here at checkout, never from the client.
    price: { type: Number, required: true, min: 0 },
    // The old price, shown crossed out. Must be higher than price.
    compareAtPrice: { type: Number, min: 0, default: null },
    sku: { type: String, trim: true, uppercase: true },
    brand: { type: String, trim: true, default: "" },
    category: { type: mongoose.Schema.Types.ObjectId, ref: "Category", required: true },
    subCategory: { type: mongoose.Schema.Types.ObjectId, ref: "Category", default: null },
    sizes: [{ type: String, trim: true }],
    colors: [{ type: String, trim: true }],
    images: { type: [imageSchema], default: [] },
    isActive: { type: Boolean, default: true },
    // Raised when orders are confirmed (phase 5); used for "popular" sorting.
    soldCount: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true, toJSON: { versionKey: false } }
);

// SKU is optional, but unique when set.
productSchema.index({ sku: 1 }, { unique: true, partialFilterExpression: { sku: { $type: "string" } } });
productSchema.index({ category: 1, price: 1 });
productSchema.index({ subCategory: 1, price: 1 });
productSchema.index({ isActive: 1, createdAt: -1 });
productSchema.index({ soldCount: -1 });

module.exports = mongoose.model("Product", productSchema);

const { z } = require("zod");
const v = require("../../utils/validators");

// The most of one item in a cart, however much is in stock.
const MAX_QUANTITY = 10;

const quantity = z.coerce
  .number({ error: "Quantity must be a number" })
  .int("Quantity must be a whole number")
  .min(1, "Quantity must be at least 1")
  .max(MAX_QUANTITY, `You can buy up to ${MAX_QUANTITY} of one item`);
const option = z.string().trim().max(40).default("");

module.exports = {
  MAX_QUANTITY,
  addItem: z.object({ productId: v.objectId("product"), size: option, color: option, quantity: quantity.default(1) }),
  updateItem: z.object({ quantity }),
};

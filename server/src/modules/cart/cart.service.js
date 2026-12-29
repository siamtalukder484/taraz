const crypto = require("crypto");
const mongoose = require("mongoose");
const Cart = require("./cart.model");
const Product = require("../products/products.model");
const inventoryService = require("../inventory/inventory.service");
const ApiError = require("../../utils/ApiError");
const { MAX_QUANTITY } = require("./cart.validation");

const GUEST_CART_TTL_MS = 30 * 24 * 60 * 60 * 1000;
const MAX_LINES = 50;
const SAVE_ATTEMPTS = 5;

// "owner" is { user } or { guestId }, and is used directly as the query filter.
const guestExpiry = () => new Date(Date.now() + GUEST_CART_TTL_MS);
const newGuestId = () => crypto.randomUUID();

const itemNotFound = () => new ApiError(404, "This item is not in your cart");
const money = (amount) => Math.round(amount * 100) / 100;

const PRODUCT_FIELDS = "name slug sku price compareAtPrice images sizes colors isActive category subCategory";
const POPULATE = [
  { path: "category", select: "isActive" },
  { path: "subCategory", select: "isActive" },
];

// The same rule as the public product pages: the product and its categories are active.
const isOnSale = (product) =>
  Boolean(product?.isActive && product.category?.isActive && product.subCategory?.isActive !== false);

// An option must be chosen when the product has it, and is empty when it doesn't.
const offers = (list, value) => (list.length ? list.includes(value) : value === "");

// Refuses a quantity above what is left. `inCart` is what the cart already holds.
const checkStock = (stock, quantity, inCart = 0) => {
  if (quantity <= stock) return;
  if (stock === 0) throw new ApiError(409, "This item is out of stock");
  throw new ApiError(409, `Only ${stock} left.${inCart ? ` You already have ${inCart} in your cart.` : ""}`);
};

const sameLine = (a, b) => String(a.product) === String(b.product) && a.size === b.size && a.color === b.color;

// ---------- Reading ----------

// What the client gets: every line with the product as it is now, and the totals.
// A line that can no longer be bought stays visible, but isn't counted in the totals.
// `session` is given when this is part of a transaction (checkout).
const present = async (cart, session = null) => {
  const lines = cart?.items ?? [];
  const products = lines.length
    ? await Product.find({ _id: { $in: lines.map((line) => line.product) } }).select(PRODUCT_FIELDS).populate(POPULATE).session(session)
    : [];
  const byId = new Map(products.map((product) => [String(product._id), product]));
  const variants = await inventoryService.getVariants(products, session);

  const items = lines.map((line) => {
    const product = byId.get(String(line.product));
    const sold = isOnSale(product) && offers(product.sizes, line.size) && offers(product.colors, line.color);
    const variant = sold && variants.get(String(product._id)).find((v) => v.size === line.size && v.color === line.color);
    const maxQuantity = Math.min(variant ? variant.stock : 0, MAX_QUANTITY);
    const available = maxQuantity > 0;
    return {
      _id: line._id,
      product: product
        ? {
            _id: product._id,
            name: product.name,
            slug: product.slug,
            sku: product.sku,
            price: product.price,
            compareAtPrice: product.compareAtPrice,
            image: product.images[0] ?? null,
          }
        : null, // deleted from the store
      size: line.size,
      color: line.color,
      quantity: line.quantity,
      available,
      // Still sold, but none left right now.
      outOfStock: sold && !available,
      // Can be below quantity when others bought it first; checkout must refuse that.
      maxQuantity,
      lineTotal: available ? money(product.price * line.quantity) : 0,
    };
  });

  const counted = items.filter((item) => item.available);
  return {
    items,
    itemCount: counted.reduce((sum, item) => sum + item.quantity, 0),
    subtotal: money(counted.reduce((sum, item) => sum + item.lineTotal, 0)),
  };
};

const getCart = async (owner, session = null) => present(owner && (await Cart.findOne(owner).session(session)), session);

// ---------- Changing ----------

// Loads the cart (or starts one), lets `edit` change it, and saves. Runs again when
// another request changed or created the same cart in between.
const changeCart = async (owner, edit) => {
  for (let attempt = 1; ; attempt++) {
    const cart = (await Cart.findOne(owner)) || new Cart(owner);
    await edit(cart);
    if (owner.guestId) cart.expiresAt = guestExpiry();
    try {
      await cart.save();
      return cart;
    } catch (error) {
      const conflict = error instanceof mongoose.Error.VersionError || error.code === 11000;
      if (!conflict) throw error;
      if (attempt === SAVE_ATTEMPTS) throw new ApiError(409, "Your cart is being changed elsewhere. Please try again.");
    }
  }
};

const addItem = async (owner, { productId, size, color, quantity }) => {
  const product = await Product.findById(productId).select(PRODUCT_FIELDS).populate(POPULATE);
  if (!isOnSale(product)) throw new ApiError(404, "This product is not available");

  const errors = [];
  if (!offers(product.sizes, size)) errors.push({ field: "size", message: product.sizes.length ? "Choose a size" : "This product has no sizes" });
  if (!offers(product.colors, color)) errors.push({ field: "color", message: product.colors.length ? "Choose a color" : "This product has no colors" });
  if (errors.length) throw new ApiError(400, "Validation failed", errors);

  const cart = await changeCart(owner, async (draft) => {
    const added = { product: product._id, size, color, quantity };
    const line = draft.items.find((item) => sameLine(item, added));
    const total = quantity + (line?.quantity ?? 0);
    if (total > MAX_QUANTITY) {
      throw new ApiError(400, `You can buy up to ${MAX_QUANTITY} of one item. You already have ${line.quantity} in your cart.`);
    }
    checkStock(await inventoryService.getStock(added), total, line?.quantity);
    if (line) line.quantity = total;
    else if (draft.items.length >= MAX_LINES) throw new ApiError(400, `A cart can hold up to ${MAX_LINES} different items`);
    else draft.items.push(added);
  });
  return present(cart);
};

const updateItem = async (owner, itemId, { quantity }) => {
  if (!owner) throw itemNotFound();
  const cart = await changeCart(owner, async (draft) => {
    const line = draft.items.id(itemId);
    if (!line) throw itemNotFound();
    checkStock(await inventoryService.getStock(line), quantity);
    line.quantity = quantity;
  });
  return present(cart);
};

const removeItem = async (owner, itemId) => {
  if (!owner) throw itemNotFound();
  const cart = await changeCart(owner, (draft) => {
    const line = draft.items.id(itemId);
    if (!line) throw itemNotFound();
    line.deleteOne();
  });
  return present(cart);
};

const clearCart = async (owner, session = null) => {
  if (owner) await Cart.deleteOne(owner).session(session);
  return present(null);
};

// After login: moves what the guest collected into the user's cart. Deleting the guest
// cart first means two requests at once can't both add it.
const mergeGuestCart = async (guestId, userId) => {
  const guestCart = await Cart.findOneAndDelete({ guestId });
  if (!guestCart?.items.length) return;
  try {
    await changeCart({ user: userId }, (draft) => {
      for (const { product, size, color, quantity } of guestCart.items) {
        const line = draft.items.find((item) => sameLine(item, { product, size, color }));
        if (line) line.quantity = Math.min(MAX_QUANTITY, line.quantity + quantity);
        else if (draft.items.length < MAX_LINES) draft.items.push({ product, size, color, quantity });
      }
    });
  } catch (error) {
    // Put it back, so the next request can try again.
    await Cart.create({ guestId, items: guestCart.items, expiresAt: guestExpiry() });
    throw error;
  }
};

module.exports = { GUEST_CART_TTL_MS, newGuestId, getCart, addItem, updateItem, removeItem, clearCart, mergeGuestCart };

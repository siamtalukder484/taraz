const cartService = require("./cart.service");
const sendResponse = require("../../utils/ApiResponse");
const { startGuestCart } = require("./cart.middleware");

const getCart = async (req, res) => {
  const cart = await cartService.getCart(req.cartOwner);
  sendResponse(res, 200, "Cart", { cart });
};

const addItem = async (req, res) => {
  const owner = req.cartOwner || { guestId: cartService.newGuestId() };
  const cart = await cartService.addItem(owner, req.body);
  // Set again on every add, so an active guest keeps the cart.
  if (owner.guestId) startGuestCart(res, owner.guestId);
  sendResponse(res, 201, "Added to cart", { cart });
};

const updateItem = async (req, res) => {
  const cart = await cartService.updateItem(req.cartOwner, req.params.itemId, req.body);
  sendResponse(res, 200, "Cart updated", { cart });
};

const removeItem = async (req, res) => {
  const cart = await cartService.removeItem(req.cartOwner, req.params.itemId);
  sendResponse(res, 200, "Removed from cart", { cart });
};

const clearCart = async (req, res) => {
  const cart = await cartService.clearCart(req.cartOwner);
  sendResponse(res, 200, "Cart emptied", { cart });
};

module.exports = { getCart, addItem, updateItem, removeItem, clearCart };

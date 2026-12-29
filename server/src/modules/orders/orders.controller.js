const ordersService = require("./orders.service");
const sendResponse = require("../../utils/ApiResponse");

const checkout = async (req, res) => {
  const { order, isNew } = await ordersService.placeOrder(req.user, req.body);
  sendResponse(res, isNew ? 201 : 200, "Order placed", { order });
};

const myOrders = async (req, res) => {
  const result = await ordersService.myOrders(req.user._id, req.query);
  sendResponse(res, 200, "Your orders", result);
};

const getOne = async (req, res) => {
  const order = await ordersService.getOne(req.user, req.params.id);
  sendResponse(res, 200, "Order", { order });
};

const cancel = async (req, res) => {
  const order = await ordersService.cancelOwn(req.user, req.params.id);
  sendResponse(res, 200, "Order cancelled", { order });
};

const list = async (req, res) => {
  const result = await ordersService.list(req.query);
  sendResponse(res, 200, "Orders", result);
};

const updateStatus = async (req, res) => {
  const order = await ordersService.updateStatus(req.user, req.params.id, req.body.status);
  sendResponse(res, 200, "Order updated", { order });
};

module.exports = { checkout, myOrders, getOne, cancel, list, updateStatus };

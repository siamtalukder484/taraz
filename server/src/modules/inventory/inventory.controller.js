const inventoryService = require("./inventory.service");
const sendResponse = require("../../utils/ApiResponse");

const list = async (req, res) => {
  const result = await inventoryService.list(req.query);
  sendResponse(res, 200, "Stock", result);
};

const getOne = async (req, res) => {
  const item = await inventoryService.getOne(req.params.productId);
  sendResponse(res, 200, "Stock", { item });
};

const setStock = async (req, res) => {
  const item = await inventoryService.setStock(req.params.productId, req.body);
  sendResponse(res, 200, "Stock saved", { item });
};

module.exports = { list, getOne, setStock };

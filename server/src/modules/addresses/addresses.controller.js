const addressesService = require("./addresses.service");
const sendResponse = require("../../utils/ApiResponse");

const list = async (req, res) => {
  const addresses = await addressesService.list(req.user._id);
  sendResponse(res, 200, "Addresses", { addresses });
};

const create = async (req, res) => {
  const address = await addressesService.create(req.user._id, req.body);
  sendResponse(res, 201, "Address saved", { address });
};

const update = async (req, res) => {
  const address = await addressesService.update(req.user._id, req.params.id, req.body);
  sendResponse(res, 200, "Address saved", { address });
};

const remove = async (req, res) => {
  await addressesService.remove(req.user._id, req.params.id);
  sendResponse(res, 200, "Address deleted");
};

module.exports = { list, create, update, remove };

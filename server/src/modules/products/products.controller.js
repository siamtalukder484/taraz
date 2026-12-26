const productsService = require("./products.service");
const sendResponse = require("../../utils/ApiResponse");
const { isStaff } = require("../../middlewares/role.middleware");

const list = async (req, res) => {
  const result = await productsService.list(req.query, { staff: isStaff(req.user) });
  sendResponse(res, 200, "Products", result);
};

const filterOptions = async (req, res) => {
  const options = await productsService.filterOptions({ staff: isStaff(req.user) });
  sendResponse(res, 200, "Filter options", { options });
};

const getOne = async (req, res) => {
  const product = await productsService.getOne(req.params.id, { staff: isStaff(req.user) });
  sendResponse(res, 200, "Product", { product });
};

const create = async (req, res) => {
  const product = await productsService.create(req.body, req.files);
  sendResponse(res, 201, "Product created", { product });
};

const update = async (req, res) => {
  const product = await productsService.update(req.params.id, req.body, req.files);
  sendResponse(res, 200, "Product updated", { product });
};

const remove = async (req, res) => {
  await productsService.remove(req.params.id);
  sendResponse(res, 200, "Product deleted");
};

module.exports = { list, filterOptions, getOne, create, update, remove };

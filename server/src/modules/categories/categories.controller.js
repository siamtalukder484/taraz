const categoriesService = require("./categories.service");
const sendResponse = require("../../utils/ApiResponse");
const { isStaff } = require("../../middlewares/role.middleware");

const list = async (req, res) => {
  const result = await categoriesService.list(req.query, { staff: isStaff(req.user) });
  sendResponse(res, 200, "Categories", result);
};

const getOne = async (req, res) => {
  const category = await categoriesService.getOne(req.params.id, { staff: isStaff(req.user) });
  sendResponse(res, 200, "Category", { category });
};

const create = async (req, res) => {
  const category = await categoriesService.create(req.body, req.file);
  sendResponse(res, 201, category.parent ? "Sub-category created" : "Category created", { category });
};

const update = async (req, res) => {
  const category = await categoriesService.update(req.params.id, req.body, req.file);
  sendResponse(res, 200, category.parent ? "Sub-category updated" : "Category updated", { category });
};

const remove = async (req, res) => {
  await categoriesService.remove(req.params.id);
  sendResponse(res, 200, "Category deleted");
};

module.exports = { list, getOne, create, update, remove };

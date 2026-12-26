const usersService = require("./users.service");
const sendResponse = require("../../utils/ApiResponse");

const listUsers = async (req, res) => {
  const result = await usersService.listUsers(req.query);
  sendResponse(res, 200, "Users", result);
};

const stats = async (req, res) => {
  const counts = await usersService.countByRole();
  sendResponse(res, 200, "User counts", { counts });
};

module.exports = { listUsers, stats };

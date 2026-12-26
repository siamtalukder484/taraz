const express = require("express");
const controller = require("./users.controller");
const schemas = require("./users.validation");
const requireAuth = require("../../middlewares/auth.middleware");
const requireRole = require("../../middlewares/role.middleware");
const validate = require("../../middlewares/validate.middleware");

const router = express.Router();

// Everything here is for admins only.
router.use(requireAuth, requireRole("admin"));

router.get("/", validate(schemas.listUsers, "query"), controller.listUsers);
router.get("/stats", controller.stats);

module.exports = router;

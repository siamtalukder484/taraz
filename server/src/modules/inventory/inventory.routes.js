const express = require("express");
const controller = require("./inventory.controller");
const schemas = require("./inventory.validation");
const requireAuth = require("../../middlewares/auth.middleware");
const requireRole = require("../../middlewares/role.middleware");
const validate = require("../../middlewares/validate.middleware");

const router = express.Router();

// Staff only. Shoppers see availability on the product itself, without exact numbers.
router.use(requireAuth, requireRole(...requireRole.STAFF_ROLES));

router.get("/", validate(schemas.list, "query"), controller.list);
router.get("/:productId", controller.getOne);
router.patch("/:productId", validate(schemas.setStock), controller.setStock);

module.exports = router;

const express = require("express");
const controller = require("./orders.controller");
const schemas = require("./orders.validation");
const requireAuth = require("../../middlewares/auth.middleware");
const requireRole = require("../../middlewares/role.middleware");
const validate = require("../../middlewares/validate.middleware");

const router = express.Router();
const adminOnly = requireRole("admin");

router.use(requireAuth);

router.post("/checkout", validate(schemas.checkout), controller.checkout);
router.get("/my-orders", validate(schemas.myOrders, "query"), controller.myOrders);

// Admins only: orders show customers' names, phones and addresses.
router.get("/", adminOnly, validate(schemas.list, "query"), controller.list);
router.patch("/:id/status", adminOnly, validate(schemas.updateStatus), controller.updateStatus);

// The customer's own order (an admin can open any).
router.get("/:id", controller.getOne);
router.patch("/:id/cancel", controller.cancel);

module.exports = router;

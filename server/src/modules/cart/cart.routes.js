const express = require("express");
const controller = require("./cart.controller");
const schemas = require("./cart.validation");
const { cartOwner } = require("./cart.middleware");
const validate = require("../../middlewares/validate.middleware");

const router = express.Router();

// For guests and logged-in users. Every route answers with the whole cart.
router.use(cartOwner);

router.get("/", controller.getCart);
router.delete("/", controller.clearCart);
router.post("/items", validate(schemas.addItem), controller.addItem);
router.patch("/items/:itemId", validate(schemas.updateItem), controller.updateItem);
router.delete("/items/:itemId", controller.removeItem);

module.exports = router;

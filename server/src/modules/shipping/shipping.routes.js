const express = require("express");
const shippingService = require("./shipping.service");
const sendResponse = require("../../utils/ApiResponse");

const router = express.Router();

// Public: districts with their delivery charge.
router.get("/", (req, res) => sendResponse(res, 200, "Delivery", { shipping: shippingService.options() }));

module.exports = router;

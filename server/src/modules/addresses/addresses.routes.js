const express = require("express");
const controller = require("./addresses.controller");
const schemas = require("./addresses.validation");
const requireAuth = require("../../middlewares/auth.middleware");
const validate = require("../../middlewares/validate.middleware");

const router = express.Router();

// The logged-in user's own addresses.
router.use(requireAuth);

router.get("/", controller.list);
router.post("/", validate(schemas.create), controller.create);
router.patch("/:id", validate(schemas.update), controller.update);
router.delete("/:id", controller.remove);

module.exports = router;

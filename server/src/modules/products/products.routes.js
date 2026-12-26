const express = require("express");
const controller = require("./products.controller");
const schemas = require("./products.validation");
const requireAuth = require("../../middlewares/auth.middleware");
const requireRole = require("../../middlewares/role.middleware");
const validate = require("../../middlewares/validate.middleware");
const upload = require("../../middlewares/upload.middleware");

const { optionalAuth } = requireAuth;
const { STAFF_ROLES } = requireRole;
const staffOnly = [requireAuth, requireRole(...STAFF_ROLES)];
const images = upload.array("images", schemas.MAX_IMAGES);

const router = express.Router();

// Public. Staff (admin, moderator) also see inactive products.
router.get("/", optionalAuth, validate(schemas.list, "query"), controller.list);
router.get("/filters", optionalAuth, controller.filterOptions);
router.get("/:id", optionalAuth, controller.getOne);

// Send as multipart/form-data; images go in the "images" field (up to 6).
router.post("/", staffOnly, images, validate(schemas.create), controller.create);
router.patch("/:id", staffOnly, images, validate(schemas.update), controller.update);
router.delete("/:id", staffOnly, controller.remove);

module.exports = router;

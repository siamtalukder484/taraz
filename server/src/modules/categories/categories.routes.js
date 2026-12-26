const express = require("express");
const controller = require("./categories.controller");
const schemas = require("./categories.validation");
const requireAuth = require("../../middlewares/auth.middleware");
const requireRole = require("../../middlewares/role.middleware");
const validate = require("../../middlewares/validate.middleware");
const upload = require("../../middlewares/upload.middleware");

const { optionalAuth } = requireAuth;
const { STAFF_ROLES } = requireRole;
const staffOnly = [requireAuth, requireRole(...STAFF_ROLES)];

const router = express.Router();

// Public. Staff (admin, moderator) also see inactive categories.
router.get("/", optionalAuth, validate(schemas.list, "query"), controller.list);
router.get("/:id", optionalAuth, controller.getOne);

// Send as multipart/form-data; the optional image goes in the "image" field.
router.post("/", staffOnly, upload.single("image"), validate(schemas.create), controller.create);
router.patch("/:id", staffOnly, upload.single("image"), validate(schemas.update), controller.update);
router.delete("/:id", staffOnly, controller.remove);

module.exports = router;

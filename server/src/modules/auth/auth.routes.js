const express = require("express");
const controller = require("./auth.controller");
const schemas = require("./auth.validation");
const requireAuth = require("../../middlewares/auth.middleware");
const validate = require("../../middlewares/validate.middleware");
const { authLimiter } = require("../../middlewares/rateLimit.middleware");

const router = express.Router();

router.post("/register", authLimiter, validate(schemas.register), controller.register);
router.post("/verify-email", authLimiter, validate(schemas.verifyEmail), controller.verifyEmail);
router.post("/resend-verification", authLimiter, validate(schemas.emailOnly), controller.resendVerification);
router.post("/login", authLimiter, validate(schemas.login), controller.login);
router.post("/forgot-password", authLimiter, validate(schemas.emailOnly), controller.forgotPassword);
router.post("/reset-password", authLimiter, validate(schemas.resetPassword), controller.resetPassword);

router.post("/refresh-token", controller.refreshToken);
router.post("/logout", controller.logout);
router.get("/me", requireAuth, controller.me);

module.exports = router;

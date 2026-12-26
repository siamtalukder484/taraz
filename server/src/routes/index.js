const express = require("express");
const authRoutes = require("../modules/auth/auth.routes");
const usersRoutes = require("../modules/users/users.routes");

const router = express.Router();

router.get("/health", (req, res) => {
  res.json({ success: true, message: "Taraz API is running" });
});

// Mount each module's routes here as it is built.
router.use("/auth", authRoutes);
router.use("/users", usersRoutes);

module.exports = router;

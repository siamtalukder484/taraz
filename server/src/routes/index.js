const express = require("express");
const authRoutes = require("../modules/auth/auth.routes");

const router = express.Router();

router.get("/health", (req, res) => {
  res.json({ success: true, message: "Taraz API is running" });
});

// Mount each module's routes here as it is built.
router.use("/auth", authRoutes);

module.exports = router;

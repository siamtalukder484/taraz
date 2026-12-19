const express = require("express");

const router = express.Router();

router.get("/health", (req, res) => {
  res.json({ success: true, message: "Taraz API is running" });
});

// Mount each module's routes here as it is built, e.g.
// router.use("/auth", require("../modules/auth/auth.routes"));

module.exports = router;

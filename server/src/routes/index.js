const express = require("express");
const authRoutes = require("../modules/auth/auth.routes");
const usersRoutes = require("../modules/users/users.routes");
const categoriesRoutes = require("../modules/categories/categories.routes");
const productsRoutes = require("../modules/products/products.routes");

const router = express.Router();

router.get("/health", (req, res) => {
  res.json({ success: true, message: "Taraz API is running" });
});

// Mount each module's routes here as it is built.
router.use("/auth", authRoutes);
router.use("/users", usersRoutes);
router.use("/categories", categoriesRoutes);
router.use("/products", productsRoutes);

module.exports = router;

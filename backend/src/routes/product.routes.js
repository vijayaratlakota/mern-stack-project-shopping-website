const express = require("express");
const auth = require("../middlewares/auth.middleware");
const { adminOnly } = require("../middlewares/role.middleware");
const {
  createProduct,
  listProducts,
  getProduct,
} = require("../controllers/product.controller");

const router = express.Router();

// open to everyone
router.get("/", listProducts);
router.get("/:id", getProduct);

// admin only Here, `auth` and `adminOnly` only are middleware.
router.post("/", auth, adminOnly, createProduct);

module.exports = router;

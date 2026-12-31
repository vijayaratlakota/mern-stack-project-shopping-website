const express = require("express");
const auth = require("../middlewares/auth.middleware");
const { adminOnly } = require("../middlewares/role.middleware");
const {
  createProduct,
  listProducts,
  listCategories,
  getProduct,
} = require("../controllers/product.controller");

const router = express.Router();

// open to everyone
router.get("/", listProducts);
router.get("/categories", listCategories); // MUST stay above /:id
router.get("/:id", getProduct);

// admin only
router.post("/", auth, adminOnly, createProduct);

module.exports = router;

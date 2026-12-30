const Product = require("../models/product.model");
const { createProductSchema } = require("../validators/product.validator");

// POST /api/products        (admin only)
async function createProduct(req, res) {
  try {
    // 1. check the data
    const result = createProductSchema.safeParse(req.body);
    if (!result.success) {
      return res.status(400).json({ message: "Invalid data" });
    }

    // 2. save
    const product = await Product.create(result.data);

    // 3. answer
    res.status(201).json({ message: "Product created", product: product });
  } catch (error) {
    console.log(error.message);
    res.status(500).json({ message: "Something went wrong" });
  }
}

// GET /api/products         (open to everyone)
async function listProducts(req, res) {
  try {
    // newest first
    const products = await Product.find().sort({ createdAt: -1 });

    res.status(200).json({ count: products.length, products: products });
  } catch (error) {
    console.log(error.message);
    res.status(500).json({ message: "Something went wrong" });
  }
}

// GET /api/products/:id     (open to everyone)
async function getProduct(req, res) {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    res.status(200).json({ product: product });
  } catch (error) {
    console.log(error.message);
    res.status(500).json({ message: "Something went wrong" });
  }
}

module.exports = { createProduct, listProducts, getProduct };

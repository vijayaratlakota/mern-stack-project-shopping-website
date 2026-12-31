const mongoose = require("mongoose");
const Product = require("../models/product.model");
const { createProductSchema } = require("../validators/product.validator");

// POST /api/products        (admin only)
async function createProduct(req, res) {
  try {
    const result = createProductSchema.safeParse(req.body);
    if (!result.success) {
      return res.status(400).json({ message: "Invalid data" });
    }

    const product = await Product.create(result.data);

    res.status(201).json({ message: "Product created", product: product });
  } catch (error) {
    console.log(error.message);
    res.status(500).json({ message: "Something went wrong" });
  }
}

// GET /api/products        (open to everyone)
// supports ?search= &category= &minPrice= &maxPrice= &sort= &page= &limit=
async function listProducts(req, res) {
  try {
    // 1. build the filter, one optional piece at a time
    const filter = {};

    if (req.query.search) {
      // $regex = "contains". $options 'i' = ignore capital letters.
      filter.name = { $regex: req.query.search, $options: "i" };
    }

    if (req.query.category) {
      filter.category = req.query.category;
    }

    // 2. the price range is built separately, because min and max
    //    both land on the same field
    const priceFilter = {};

    if (req.query.minPrice) {
      priceFilter.$gte = Number(req.query.minPrice); // greater than or equal
    }

    if (req.query.maxPrice) {
      priceFilter.$lte = Number(req.query.maxPrice); // less than or equal
    }

    // only attach it if something was actually added
    if (Object.keys(priceFilter).length > 0) {
      filter.price = priceFilter;
    }

    // 3. sorting — newest first unless asked otherwise
    let sort = { createdAt: -1 };

    if (req.query.sort === "price_asc") {
      sort = { price: 1 };
    }

    if (req.query.sort === "price_desc") {
      sort = { price: -1 };
    }

    if (req.query.sort === "oldest") {
      sort = { createdAt: 1 };
    }

    // 4. pagination
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    // 5. the products for this page
    const products = await Product.find(filter)
      .sort(sort)
      .skip(skip)
      .limit(limit);

    // 6. how many match in total, ignoring the page
    const total = await Product.countDocuments(filter);

    // 7. answer
    res.status(200).json({
      page: page,
      limit: limit,
      total: total,
      totalPages: Math.ceil(total / limit),
      count: products.length,
      products: products,
    });
  } catch (error) {
    console.log(error.message);
    res.status(500).json({ message: "Something went wrong" });
  }
}

// GET /api/products/categories        (open to everyone)
async function listCategories(req, res) {
  try {
    // distinct() returns every different value of one field
    const categories = await Product.distinct("category");

    res.status(200).json({ categories: categories });
  } catch (error) {
    console.log(error.message);
    res.status(500).json({ message: "Something went wrong" });
  }
}

// GET /api/products/:id        (open to everyone)
async function getProduct(req, res) {
  try {
    const id = req.params.id;

    // is it even a possible MongoDB id? This is the 8.8 fix.
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid product id" });
    }

    const product = await Product.findById(id);

    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    res.status(200).json({ product: product });
  } catch (error) {
    console.log(error.message);
    res.status(500).json({ message: "Something went wrong" });
  }
}

module.exports = { createProduct, listProducts, listCategories, getProduct };

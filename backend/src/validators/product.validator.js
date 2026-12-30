const { z } = require("zod");

// the rules for creating a product
const createProductSchema = z.object({
  name: z.string().min(2),
  description: z.string().min(10),
  price: z.number().positive(),
  category: z.string().min(2),
  stock: z.number().int().min(0),
  image: z.string().optional(),
});

module.exports = { createProductSchema };

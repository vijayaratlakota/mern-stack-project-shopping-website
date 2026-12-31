const { z } = require("zod");

// the rules a signup body must follow
const signupSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(6),
});

// the rules a login body must follow
const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

module.exports = { signupSchema, loginSchema };

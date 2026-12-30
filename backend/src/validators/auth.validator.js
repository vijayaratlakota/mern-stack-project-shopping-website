const { z } = require("zod");

// the rules a signup body must follow
const signupSchema = z.object({
  name: z.string().min(2), // text, at least 2 characters
  email: z.string().email(), // text, must look like an email
  password: z.string().min(6), // text, at least 6 characters
});

module.exports = { signupSchema };

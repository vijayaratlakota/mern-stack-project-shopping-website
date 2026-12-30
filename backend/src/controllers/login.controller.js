const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/user.model");
const { loginSchema } = require("../validators/auth.validator");

// POST /api/auth/login
async function login(req, res) {
  try {
    // 1. check the data
    const result = loginSchema.safeParse(req.body); //If that is from the Zod, it is not good. We will reject this.
    if (!result.success) {
      return res.status(400).json({ message: "Invalid data" });
    }

    const email = result.data.email;
    const password = result.data.password;

    // 2. find the user by email
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(401).json({ message: "Wrong email or password" });
    }

    // 3. check the password against the stored hash
    const passwordOk = await bcrypt.compare(password, user.password); //User password is the password we are getting from the body, which the user enters.
    if (!passwordOk) {
      return res.status(401).json({ message: "Wrong email or password" });
    }

    // 4. a pending delivery manager cannot log in yet
    if (user.status === "pending") {
      return res
        .status(403)
        .json({ message: "Your account is waiting for admin approval" });
    }

    // 5. make the token
    const token = jwt.sign(
      { id: user._id, role: user.role }, // what goes inside the token
      process.env.JWT_ACCESS_SECRET, // the secret that signs it
      { expiresIn: "15m" }, // it stops working after 15 minutes
    );

    // 6. answer
    res.status(200).json({
      message: "Logged in",
      token: token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        status: user.status,
      },
    });
  } catch (error) {
    console.log(error.message);
    res.status(500).json({ message: "Something went wrong" });
  }
}

module.exports = { login };

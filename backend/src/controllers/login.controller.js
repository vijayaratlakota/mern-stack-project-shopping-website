const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/user.model");
const { loginSchema } = require("../validators/auth.validator");

// POST /api/auth/login
async function login(req, res) {
  try {
    // 1. check the data
    const result = loginSchema.safeParse(req.body);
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
    const passwordOk = await bcrypt.compare(password, user.password);
    if (!passwordOk) {
      return res.status(401).json({ message: "Wrong email or password" });
    }

    // 4. a pending delivery manager cannot log in yet
    if (user.status === "pending") {
      return res
        .status(403)
        .json({ message: "Your account is waiting for admin approval" });
    }

    // 5. the short token — sent in the response, used on every request
    const accessToken = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_ACCESS_SECRET,
      { expiresIn: "15m" },
    );

    // 6. the long token — only ever used to get a new access token
    const refreshToken = jwt.sign(
      { id: user._id },
      process.env.JWT_REFRESH_SECRET,
      { expiresIn: "7d" },
    );

    // 7. remember it in the database, so logout can forget it later
    user.refreshToken = refreshToken;
    await user.save();

    // 8. put the long token in a cookie the browser handles by itself
    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: false,
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    // 9. answer with the short token
    res.status(200).json({
      message: "Logged in",
      token: accessToken,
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

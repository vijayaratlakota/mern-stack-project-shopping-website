const jwt = require("jsonwebtoken");
const User = require("../models/user.model");

// POST /api/auth/logout
async function logout(req, res) {
  try {
    const token = req.cookies.refreshToken;

    // forget it in the database, if we can work out whose it is
    if (token) {
      try {
        const payload = jwt.verify(token, process.env.JWT_REFRESH_SECRET);
        const user = await User.findById(payload.id);

        if (user) {
          user.refreshToken = "";
          await user.save();
        }
      } catch (error) {
        // the token was already expired or fake, so there is nothing
        // to clear in the database. Logout must still succeed.
      }
    }

    // remove it from the browser. These options must match the ones
    // used when setting it, or the browser keeps the original.
    res.clearCookie("refreshToken", {
      httpOnly: true,
      secure: false,
      sameSite: "lax",
    });

    res.status(200).json({ message: "Logged out" });
  } catch (error) {
    console.log(error.message);
    res.status(500).json({ message: "Something went wrong" });
  }
}

module.exports = { logout };

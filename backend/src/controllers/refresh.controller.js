const jwt = require("jsonwebtoken");
const User = require("../models/user.model");

// POST /api/auth/refresh
async function refresh(req, res) {
  try {
    // 1. read the cookie. cookieParser() in app.js put it here.
    const token = req.cookies.refreshToken;

    if (!token) {
      return res.status(401).json({ message: "No refresh token" });
    }

    // 2. check the signature and the 7 days.
    //    A bad token must be a 401, not a crash, so verify
    //    gets its own small try/catch.
    let payload;

    try {
      payload = jwt.verify(token, process.env.JWT_REFRESH_SECRET);
    } catch (error) {
      return res
        .status(401)
        .json({ message: "Refresh token is invalid or expired" });
    }

    // 3. the account must still exist
    const user = await User.findById(payload.id);

    if (!user) {
      return res.status(401).json({ message: "User no longer exists" });
    }

    // 4. the token must be the one we handed out
    if (user.refreshToken !== token) {
      return res
        .status(401)
        .json({ message: "Refresh token is no longer valid" });
    }

    // 5. and the account must still be allowed in
    if (user.status === "pending") {
      return res
        .status(403)
        .json({ message: "Your account is waiting for admin approval" });
    }

    // 6. a brand new access token, with the role read fresh
    const accessToken = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_ACCESS_SECRET,
      { expiresIn: "15m" },
    );

    res.status(200).json({ token: accessToken });
  } catch (error) {
    console.log(error.message);
    res.status(500).json({ message: "Something went wrong" });
  }
}

module.exports = { refresh };

const User = require("../models/user.model");

// GET /api/auth/me
async function me(req, res) {
  try {
    // req.user.id was put there by the auth middleware
    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.status(200).json({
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

module.exports = { me };

//This endpoint looks pointless and is not. The React app reloads,
//  the token is still in storage, and the app needs to know who it belongs to before drawing anything.
//  It calls /me.

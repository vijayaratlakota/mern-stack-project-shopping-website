const User = require("../models/user.model");

// GET /api/auth/pending-managers
async function listPendingManagers(req, res) {
  try {
    // find() returns an array. Empty array if there are none.
    const users = await User.find({
      role: "delivery_manager",
      status: "pending",
    });

    // build a safe list — never send whole documents, they contain the hash
    const list = users.map(function (user) {
      return {
        id: user._id,
        name: user.name,
        email: user.email,
      };
    });

    res.status(200).json({ count: list.length, managers: list });
  } catch (error) {
    console.log(error.message);
    res.status(500).json({ message: "Something went wrong" });
  }
}

// PATCH /api/auth/approve/:id
async function approveManager(req, res) {
  try {
    // :id in the URL arrives as req.params.id
    const id = req.params.id;

    const user = await User.findById(id);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    if (user.role !== "delivery_manager") {
      return res
        .status(400)
        .json({ message: "This user is not a delivery manager" });
    }

    if (user.status === "active") {
      return res.status(400).json({ message: "Already approved" });
    }

    // the one field that changes
    user.status = "active";
    await user.save();

    res.status(200).json({
      message: "Approved",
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

module.exports = { listPendingManagers, approveManager };

// Manager waiting for admin approval.Nothing in your project could change that status.
//  The admin had no button to press. approve.controller.js is that button.

const User = require("../models/user.model");
const { signupSchema } = require("../validators/auth.validator");

// POST /api/auth/user/signup
async function signupUser(req, res) {
  try {
    // 1. check the data
    const result = signupSchema.safeParse(req.body); //checking the data from zod
    if (!result.success) {
      return res.status(400).json({ message: "Invalid data" });
    }

    const name = result.data.name;
    const email = result.data.email;
    const password = result.data.password;

    // 2. email already used?
    const existing = await User.findOne({ email: email.toLowerCase() }); //User is nothing but model
    if (existing) {
      return res.status(409).json({ message: "Email already registered" });
    }

    // 3. this URL always creates a customer
    let role = "customer";

    // but the very first user in the database becomes the admin
    const total = await User.countDocuments();
    if (total === 0) {
      role = "admin";
    }

    // 4. save
    const user = await User.create({
      name: name,
      email: email,
      password: password,
      role: role,
      status: "active",
    });

    // 5. answer
    res.status(201).json({
      message: "Registered",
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

// POST /api/auth/manager/signup
async function signupManager(req, res) {
  try {
    // 1. check the data
    const result = signupSchema.safeParse(req.body);
    if (!result.success) {
      return res.status(400).json({ message: "Invalid data" });
    }

    const name = result.data.name;
    const email = result.data.email;
    const password = result.data.password;

    // 2. email already used?
    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.status(409).json({ message: "Email already registered" });
    }

    // 3. this URL always creates a delivery manager, waiting for approval
    let role = "delivery_manager";
    let status = "pending";

    // but the very first user in the database becomes an active admin
    const total = await User.countDocuments();
    if (total === 0) {
      role = "admin";
      status = "active";
    }

    // 4. save
    const user = await User.create({
      name: name,
      email: email,
      password: password,
      role: role,
      status: status,
    });

    // 5. answer
    res.status(201).json({
      message: "Registered",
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

module.exports = { signupUser, signupManager };
